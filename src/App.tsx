import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { PanelLeftOpen, Settings } from 'lucide-react';
import { BuildGuideView } from './components/BuildGuideView';
import { ChatView } from './components/ChatView';
import { ModelStudioView } from './components/ModelStudioView';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { StudioLogo } from './components/StudioLogo';
import { DEFAULT_PREFERENCES, extractAdaptiveSignals } from './lib/adaptiveProfile';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import {
  SCHEMA_LIMITS,
  type ChatMessage,
  type ChatThread,
  type LearnedKnowledgeEntryPayload,
  type ModelSourceMode,
  type ModelStatusResponse,
  type ThemeMode,
  type UserPreferences,
  type WorkspaceTab,
} from './types/studio';

const LOCAL_THREADS_KEY = 'vellum_local_threads';
const LOCAL_PREFS_KEY = 'vellum_local_prefs';
const LOCAL_THEME_KEY = 'vellum_theme';

function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now()}_${rand}`;
}

function applyThemeClass(theme: ThemeMode): void {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', shouldDark);
  try {
    localStorage.setItem(LOCAL_THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('chat');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PREFS_KEY);
      if (saved) {
        return { ...DEFAULT_PREFERENCES, ...(JSON.parse(saved) as Partial<UserPreferences>) };
      }
    } catch {
      // Ignore parse errors
    }
    return DEFAULT_PREFERENCES;
  });
  const profileExistsRef = useRef(false);

  const [threads, setThreads] = useState<ChatThread[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_THREADS_KEY);
      return saved ? (JSON.parse(saved) as ChatThread[]) : [];
    } catch {
      return [];
    }
  });
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [modelStatus, setModelStatus] = useState<ModelStatusResponse | null>(null);
  const [modelMode, setModelMode] = useState<ModelSourceMode>('builtin');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(640);

  const [isStreaming, setIsStreaming] = useState(false);
  const [imageMode, setImageMode] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [saveLabel, setSaveLabel] = useState('Auto-saved');
  const abortRef = useRef<AbortController | null>(null);
  const streamingMsgIdRef = useRef<string | null>(null);
  const hydratedThreadIdsRef = useRef<Set<string>>(new Set());
  const sharedKnowledgeIdsRef = useRef<Set<string>>(new Set());

  // Sync theme to <html>
  useEffect(() => {
    applyThemeClass(preferences.theme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (preferences.theme === 'system') applyThemeClass('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [preferences.theme]);

  // Fetch initial custom model engine status
  useEffect(() => {
    fetch('/api/model/status')
      .then((r) => r.json())
      .then((data: ModelStatusResponse) => {
        setModelStatus(data);
        setPreferences((prev) =>
          prev.customCorpus
            ? prev
            : { ...prev, customCorpus: data.corpusPreview || prev.customCorpus }
        );
      })
      .catch(() => {
        // Non-fatal if offline
      });
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser?.displayName) {
        setPreferences((prev) =>
          prev.displayName ? prev : { ...prev, displayName: firebaseUser.displayName || '' }
        );
      }
    });
    return () => unsub();
  }, []);

  // Real-time Firestore listener for user profile & threads when signed in
  useEffect(() => {
    if (!authReady || !user) return;

    const profileRef = doc(db, 'users', user.uid, 'profile', 'preferences');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          profileExistsRef.current = true;
          const data = snap.data() as Partial<UserPreferences>;
          setPreferences((prev) => ({
            ...prev,
            displayName: typeof data.displayName === 'string' ? data.displayName : prev.displayName,
            theme: data.theme || prev.theme,
            toneStyle: data.toneStyle || prev.toneStyle,
            responseLength: data.responseLength || prev.responseLength,
            interests: Array.isArray(data.interests) ? data.interests : prev.interests,
            learnedTraits: Array.isArray(data.learnedTraits)
              ? data.learnedTraits
              : prev.learnedTraits,
            autoAdapt: typeof data.autoAdapt === 'boolean' ? data.autoAdapt : prev.autoAdapt,
            systemDirective:
              typeof data.systemDirective === 'string'
                ? data.systemDirective
                : prev.systemDirective,
            customCorpus:
              typeof data.customCorpus === 'string' && data.customCorpus.length > 0
                ? data.customCorpus
                : prev.customCorpus,
          }));
        } else {
          profileExistsRef.current = false;
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/profile/preferences`);
      }
    );

    const threadsQuery = query(
      collection(db, 'users', user.uid, 'threads'),
      where('ownerUid', '==', user.uid)
    );
    const unsubThreads = onSnapshot(
      threadsQuery,
      (snapshot) => {
        const docs: ChatThread[] = snapshot.docs.map((d) => {
          const raw = d.data();
          const updated =
            raw.updatedAt && typeof raw.updatedAt.toDate === 'function'
              ? raw.updatedAt.toDate().toISOString()
              : new Date().toISOString();
          return {
            id: d.id,
            title: String(raw.title || 'Untitled Chat'),
            preview: String(raw.preview || ''),
            messageCount: typeof raw.messageCount === 'number' ? raw.messageCount : 0,
            updatedAt: updated,
            messages: [],
          };
        });
        docs.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

        setThreads((prev) =>
          docs.map((docThread) => {
            const existing = prev.find((p) => p.id === docThread.id);
            return existing && existing.messages.length > 0
              ? { ...docThread, messages: existing.messages }
              : docThread;
          })
        );

        // Hydrate up to 8 most recent threads in the background so past Q&As are remembered across chats
        const recentToHydrate = docs
          .slice(0, 8)
          .filter((d) => !hydratedThreadIdsRef.current.has(d.id) && d.messageCount > 0);
        recentToHydrate.forEach((docThread) => {
          hydratedThreadIdsRef.current.add(docThread.id);
          const msgQ = query(
            collection(db, 'users', user.uid, 'threads', docThread.id, 'messages'),
            where('ownerUid', '==', user.uid),
            where('threadId', '==', docThread.id)
          );
          getDocs(msgQ)
            .then((msgSnap) => {
              const loadedMsgs: ChatMessage[] = msgSnap.docs.map((mDoc) => {
                const raw = mDoc.data();
                const created =
                  raw.createdAt && typeof raw.createdAt.toDate === 'function'
                    ? raw.createdAt.toDate().toISOString()
                    : new Date().toISOString();
                return {
                  id: mDoc.id,
                  role: raw.role === 'user' ? 'user' : 'assistant',
                  content: String(raw.content || ''),
                  timestamp: created,
                  tokenCount: typeof raw.tokenCount === 'number' ? raw.tokenCount : 0,
                  adaptedFor: Array.isArray(raw.adaptedFor) ? raw.adaptedFor : [],
                  sourceMode: raw.sourceMode === 'external' ? 'external' : 'builtin',
                };
              });
              loadedMsgs.sort(
                (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
              );
              setThreads((prev) =>
                prev.map((t) =>
                  t.id === docThread.id && t.messages.length === 0
                    ? { ...t, messages: loadedMsgs }
                    : t
                )
              );
            })
            .catch((err) => {
              handleFirestoreError(
                err,
                OperationType.LIST,
                `users/${user.uid}/threads/${docThread.id}/messages`
              );
            });
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/threads`);
      }
    );

    const sharedKnowledgeQuery = query(
      collection(db, 'shared_knowledge'),
      where('visibility', '==', 'shared'),
      limit(500)
    );
    const unsubSharedKnowledge = onSnapshot(
      sharedKnowledgeQuery,
      (snapshot) => {
        const nextIds = new Set<string>();
        const entries: LearnedKnowledgeEntryPayload[] = [];
        snapshot.docs.forEach((d) => {
          nextIds.add(d.id);
          const raw = d.data();
          if (typeof raw.query === 'string' && typeof raw.answer === 'string') {
            entries.push({
              id: d.id,
              query: raw.query,
              normalizedQuery:
                typeof raw.normalizedQuery === 'string' ? raw.normalizedQuery : raw.query,
              answer: raw.answer,
              keywords: Array.isArray(raw.keywords) ? raw.keywords : [],
              sources: Array.isArray(raw.sources) ? raw.sources : [],
              isTimeSensitive: Boolean(raw.isTimeSensitive),
              learnedAt:
                typeof raw.learnedAt === 'string' ? raw.learnedAt : new Date().toISOString(),
            });
          }
        });
        sharedKnowledgeIdsRef.current = nextIds;

        if (entries.length > 0) {
          void fetch('/api/knowledge/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ entries: entries.slice(0, 200) }),
          }).catch(() => {
            // Non-fatal if server sync temporarily unavailable
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'shared_knowledge');
      }
    );

    return () => {
      unsubProfile();
      unsubThreads();
      unsubSharedKnowledge();
    };
  }, [authReady, user]);

  // Real-time Firestore listener for active thread messages when signed in
  useEffect(() => {
    if (!authReady || !user || !activeThreadId) return;
    const msgsQuery = query(
      collection(db, 'users', user.uid, 'threads', activeThreadId, 'messages'),
      where('ownerUid', '==', user.uid),
      where('threadId', '==', activeThreadId)
    );

    const unsub = onSnapshot(
      msgsQuery,
      (snapshot) => {
        const loaded: ChatMessage[] = snapshot.docs.map((d) => {
          const raw = d.data();
          const created =
            raw.createdAt && typeof raw.createdAt.toDate === 'function'
              ? raw.createdAt.toDate().toISOString()
              : new Date().toISOString();
          return {
            id: d.id,
            role: raw.role === 'user' ? 'user' : 'assistant',
            content: String(raw.content || ''),
            timestamp: created,
            tokenCount: typeof raw.tokenCount === 'number' ? raw.tokenCount : 0,
            adaptedFor: Array.isArray(raw.adaptedFor) ? raw.adaptedFor : [],
            sourceMode: raw.sourceMode === 'external' ? 'external' : 'builtin',
          };
        });
        loaded.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

        setThreads((prev) =>
          prev.map((t) => {
            if (t.id !== activeThreadId) return t;
            const streamingId = streamingMsgIdRef.current;
            const streamingMsg = streamingId
              ? t.messages.find((m) => m.id === streamingId)
              : undefined;
            if (streamingMsg && !loaded.some((m) => m.id === streamingId)) {
              return { ...t, messages: [...loaded, streamingMsg] };
            }
            return loaded.length >= t.messages.length ? { ...t, messages: loaded } : t;
          })
        );
      },
      (error) => {
        handleFirestoreError(
          error,
          OperationType.LIST,
          `users/${user.uid}/threads/${activeThreadId}/messages`
        );
      }
    );

    return () => unsub();
  }, [authReady, user, activeThreadId]);

  // Persist local fallback when signed out
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_THREADS_KEY, JSON.stringify(threads));
      } catch {
        // Ignore storage errors
      }
    }
  }, [threads, user]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage errors
    }
  }, [preferences]);

  const persistPreferencesToCloud = useCallback(
    async (nextPrefs: UserPreferences) => {
      if (!user) return;
      setSaveLabel('Saving...');
      const path = `users/${user.uid}/profile/preferences`;
      const ref = doc(db, 'users', user.uid, 'profile', 'preferences');
      const safePayload = {
        ownerUid: user.uid,
        displayName: nextPrefs.displayName.slice(0, 120),
        theme: nextPrefs.theme,
        toneStyle: nextPrefs.toneStyle.slice(0, 80) || 'Warm & Collaborative',
        responseLength: nextPrefs.responseLength,
        interests: nextPrefs.interests.slice(0, SCHEMA_LIMITS.INTERESTS_MAX),
        learnedTraits: nextPrefs.learnedTraits.slice(0, SCHEMA_LIMITS.LEARNED_TRAITS_MAX),
        autoAdapt: nextPrefs.autoAdapt,
        systemDirective: nextPrefs.systemDirective.slice(0, SCHEMA_LIMITS.DIRECTIVE_MAX),
        customCorpus: nextPrefs.customCorpus.slice(0, SCHEMA_LIMITS.CORPUS_MAX),
      };

      try {
        if (profileExistsRef.current) {
          await updateDoc(ref, {
            ...safePayload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ...safePayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          profileExistsRef.current = true;
        }
        setSaveLabel('Auto-saved');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user]
  );

  const handleUpdatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        void persistPreferencesToCloud(next);
        return next;
      });
    },
    [persistPreferencesToCloud]
  );

  const handleSignIn = async () => {
    setAuthLoading(true);
    setChatError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    profileExistsRef.current = false;
    hydratedThreadIdsRef.current.clear();
    sharedKnowledgeIdsRef.current.clear();
    setActiveThreadId(null);
  };

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId]
  );

  const handleNewThread = () => {
    setActiveThreadId(null);
    setActiveTab('chat');
    setChatError(null);
  };

  const handleDeleteThread = async (threadId: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
    }
    if (user) {
      const threadPath = `users/${user.uid}/threads/${threadId}`;
      try {
        const msgsSnap = await getDocs(
          query(
            collection(db, 'users', user.uid, 'threads', threadId, 'messages'),
            where('ownerUid', '==', user.uid),
            where('threadId', '==', threadId)
          )
        );
        for (const msgDoc of msgsSnap.docs) {
          await deleteDoc(msgDoc.ref);
        }
        await deleteDoc(doc(db, 'users', user.uid, 'threads', threadId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, threadPath);
      }
    }
  };

  const saveMessageToFirestore = async (
    uid: string,
    threadId: string,
    threadTitle: string,
    isNewThread: boolean,
    messageCount: number,
    message: ChatMessage
  ) => {
    setSaveLabel('Saving...');
    const threadRef = doc(db, 'users', uid, 'threads', threadId);
    try {
      if (isNewThread) {
        await setDoc(threadRef, {
          ownerUid: uid,
          title: threadTitle.slice(0, SCHEMA_LIMITS.TITLE_MAX) || 'New Conversation',
          preview: message.content.slice(0, SCHEMA_LIMITS.PREVIEW_MAX),
          messageCount,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(threadRef, {
          title: threadTitle.slice(0, SCHEMA_LIMITS.TITLE_MAX) || 'New Conversation',
          preview: message.content.slice(0, SCHEMA_LIMITS.PREVIEW_MAX),
          messageCount,
          updatedAt: serverTimestamp(),
        });
      }

      const msgRef = doc(db, 'users', uid, 'threads', threadId, 'messages', message.id);
      await setDoc(msgRef, {
        ownerUid: uid,
        threadId,
        role: message.role,
        content: message.content.slice(0, SCHEMA_LIMITS.CONTENT_MAX) || ' ',
        tokenCount: Math.max(0, Math.round(message.tokenCount)),
        adaptedFor: message.adaptedFor.slice(0, SCHEMA_LIMITS.ADAPTED_FOR_MAX),
        sourceMode: message.sourceMode,
        createdAt: serverTimestamp(),
      });
      setSaveLabel('Auto-saved');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/threads/${threadId}`);
    }
  };

  const persistLearnedKnowledgeToFirestore = async (
    uid: string,
    entry: LearnedKnowledgeEntryPayload
  ) => {
    if (!entry.id || !/^[a-zA-Z0-9_-]{1,128}$/.test(entry.id)) return;
    const queryStr = entry.query.trim().slice(0, 300);
    const normalizedQueryStr = entry.normalizedQuery.trim().slice(0, 300) || queryStr;
    const answerStr = entry.answer.trim().slice(0, 6000);
    if (!queryStr || !normalizedQueryStr || !answerStr) return;

    const keywords = (entry.keywords ?? [])
      .filter((k): k is string => typeof k === 'string' && k.trim().length > 0)
      .map((k) => k.trim().slice(0, 64))
      .slice(0, 16);
    const sources = (entry.sources ?? [])
      .filter((s): s is string => typeof s === 'string' && /^https?:\/\//i.test(s))
      .map((s) => s.slice(0, 500))
      .slice(0, 5);
    const learnedAt = (entry.learnedAt || new Date().toISOString()).slice(0, 64);
    const knowledgeRef = doc(db, 'shared_knowledge', entry.id);

    try {
      if (sharedKnowledgeIdsRef.current.has(entry.id)) {
        await updateDoc(knowledgeRef, {
          answer: answerStr,
          keywords,
          sources,
          isTimeSensitive: Boolean(entry.isTimeSensitive),
          learnedAt,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(knowledgeRef, {
          contributorUid: uid,
          visibility: 'shared',
          query: queryStr,
          normalizedQuery: normalizedQueryStr,
          answer: answerStr,
          keywords,
          sources,
          isTimeSensitive: Boolean(entry.isTimeSensitive),
          learnedAt,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        sharedKnowledgeIdsRef.current.add(entry.id);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `shared_knowledge/${entry.id}`);
    }
  };

  const runAssistantStream = async (
    threadId: string,
    threadTitle: string,
    historyForModel: ChatMessage[],
    effectivePrefs: UserPreferences,
    existingCount: number
  ) => {
    const assistantMsgId = makeSafeId('msg');
    const placeholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      tokenCount: 0,
      adaptedFor: [],
      sourceMode: modelMode,
    };

    streamingMsgIdRef.current = assistantMsgId;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, messages: [...t.messages, placeholder] } : t
      )
    );

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);
    setChatError(null);

    let finalContent = '';
    let finalTokenCount = 0;
    let finalAdaptedFor: string[] = [];
    let finalSourceMode: ModelSourceMode = modelMode;
    let learnedEntry: LearnedKnowledgeEntryPayload | null = null;

    const pastMemories: Array<{
      threadTitle: string;
      question: string;
      reply: string;
      timestamp: string;
    }> = [];

    // Collect past Q&A pairs from other threads (chronologically oldest -> newest)
    const otherThreads = [...threads]
      .filter((t) => t.id !== threadId)
      .slice(0, 12)
      .reverse();

    for (const t of otherThreads) {
      if (t.messages.length > 0) {
        for (let i = 0; i < t.messages.length; i++) {
          const m = t.messages[i];
          if (m.role === 'user') {
            const nextA = t.messages[i + 1]?.role === 'assistant' ? t.messages[i + 1].content : '';
            pastMemories.push({
              threadTitle: t.title,
              question: m.content.slice(0, 1000),
              reply: nextA.slice(0, 3000),
              timestamp: m.timestamp,
            });
          }
        }
      } else if (t.title) {
        pastMemories.push({
          threadTitle: t.title,
          question: t.title.slice(0, 1000),
          reply: t.preview.slice(0, 3000),
          timestamp: t.updatedAt,
        });
      }
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: modelMode,
          temperature,
          maxTokens,
          imageMode,
          pastMemories: pastMemories.slice(-50),
          messages: historyForModel.map((m) => ({ role: m.role, content: m.content })),
          personalization: {
            displayName: effectivePrefs.displayName,
            toneStyle: effectivePrefs.toneStyle,
            responseLength: effectivePrefs.responseLength,
            interests: effectivePrefs.interests,
            learnedTraits: effectivePrefs.learnedTraits,
            systemDirective: effectivePrefs.systemDirective,
          },
        }),
      });

      if (!response.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = JSON.parse(line.slice(6)) as {
            type: 'status' | 'token' | 'done' | 'error';
            status?: string;
            token?: string;
            tokenCount?: number;
            adaptedFor?: string[];
            sourceMode?: ModelSourceMode;
            learnedEntry?: LearnedKnowledgeEntryPayload | null;
            error?: string;
          };

          if (payload.type === 'status' && payload.status) {
            const statusMsg = payload.status;
            setThreads((prev) =>
              prev.map((t) =>
                t.id === threadId
                  ? {
                      ...t,
                      messages: t.messages.map((m) =>
                        m.id === assistantMsgId ? { ...m, statusText: statusMsg } : m
                      ),
                    }
                  : t
              )
            );
          } else if (payload.type === 'token' && payload.token) {
            finalContent += payload.token;
            setThreads((prev) =>
              prev.map((t) =>
                t.id === threadId
                  ? {
                      ...t,
                      messages: t.messages.map((m) =>
                        m.id === assistantMsgId
                          ? { ...m, content: finalContent, statusText: undefined }
                          : m
                      ),
                    }
                  : t
              )
            );
          } else if (payload.type === 'done') {
            finalTokenCount = payload.tokenCount ?? finalContent.split(/\s+/).length;
            finalAdaptedFor = payload.adaptedFor ?? [];
            finalSourceMode = payload.sourceMode ?? modelMode;
            learnedEntry = payload.learnedEntry ?? null;
          } else if (payload.type === 'error') {
            setChatError(payload.error || 'Model inference error.');
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setChatError(err instanceof Error ? err.message : 'Failed to reach model proxy.');
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      streamingMsgIdRef.current = null;
    }

    const completedMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: finalContent || 'Generation stopped.',
      timestamp: new Date().toISOString(),
      tokenCount: finalTokenCount || Math.max(1, finalContent.split(/\s+/).length),
      adaptedFor: finalAdaptedFor,
      sourceMode: finalSourceMode,
    };

    const nextCount = existingCount + 1;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              preview: completedMsg.content.slice(0, SCHEMA_LIMITS.PREVIEW_MAX),
              messageCount: nextCount,
              updatedAt: new Date().toISOString(),
              messages: t.messages.map((m) => (m.id === assistantMsgId ? completedMsg : m)),
            }
          : t
      )
    );

    if (user && completedMsg.content.trim().length > 0) {
      await saveMessageToFirestore(
        user.uid,
        threadId,
        threadTitle,
        false,
        nextCount,
        completedMsg
      );
      if (learnedEntry) {
        await persistLearnedKnowledgeToFirestore(user.uid, learnedEntry);
      }
    }
  };

  const handleSendMessage = async (text: string) => {
    const cleanText = text.trim().slice(0, SCHEMA_LIMITS.CONTENT_MAX);
    if (!cleanText || isStreaming) return;

    // Extract adaptive personality/interest cues
    const adaptive = extractAdaptiveSignals(cleanText, preferences);
    const effectivePrefs: UserPreferences = adaptive.changed
      ? {
          ...preferences,
          interests: adaptive.nextInterests,
          learnedTraits: adaptive.nextLearnedTraits,
        }
      : preferences;

    if (adaptive.changed) {
      handleUpdatePreferences({
        interests: adaptive.nextInterests,
        learnedTraits: adaptive.nextLearnedTraits,
      });
    }

    const isNew = !activeThread;
    const threadId = activeThread?.id ?? makeSafeId('thr');
    const threadTitle =
      activeThread && activeThread.messages.length > 0
        ? activeThread.title
        : cleanText.slice(0, 48);

    const userMsg: ChatMessage = {
      id: makeSafeId('msg'),
      role: 'user',
      content: cleanText,
      timestamp: new Date().toISOString(),
      tokenCount: cleanText.split(/\s+/).length,
      adaptedFor: [],
      sourceMode: modelMode,
    };

    const prevMessages = activeThread?.messages ?? [];
    const nextMessages = [...prevMessages, userMsg];
    const nextCount = nextMessages.length;

    if (isNew) {
      const createdThread: ChatThread = {
        id: threadId,
        title: threadTitle,
        preview: cleanText.slice(0, SCHEMA_LIMITS.PREVIEW_MAX),
        messageCount: nextCount,
        updatedAt: new Date().toISOString(),
        messages: nextMessages,
      };
      setThreads((prev) => [createdThread, ...prev]);
      setActiveThreadId(threadId);
    } else {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                title: threadTitle,
                preview: cleanText.slice(0, SCHEMA_LIMITS.PREVIEW_MAX),
                messageCount: nextCount,
                updatedAt: new Date().toISOString(),
                messages: nextMessages,
              }
            : t
        )
      );
    }

    if (user) {
      await saveMessageToFirestore(user.uid, threadId, threadTitle, isNew, nextCount, userMsg);
    }

    await runAssistantStream(threadId, threadTitle, nextMessages, effectivePrefs, nextCount);
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
  };

  const handleRegenerateLast = async () => {
    if (!activeThread || isStreaming) return;
    const msgs = [...activeThread.messages];
    if (msgs.length === 0) return;
    if (msgs[msgs.length - 1].role === 'assistant') {
      msgs.pop();
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? { ...t, messages: msgs } : t))
      );
    }
    await runAssistantStream(
      activeThread.id,
      activeThread.title,
      msgs,
      preferences,
      msgs.length
    );
  };

  const handleRetrainModel = async (corpusText: string, customName: string) => {
    const res = await fetch('/api/model/train', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ corpus: corpusText, modelName: customName }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      throw new Error(err.error || 'Failed to train model.');
    }
    const data = (await res.json()) as { stats: ModelStatusResponse['stats'] };
    setModelStatus((prev) =>
      prev
        ? { ...prev, stats: data.stats, corpusPreview: corpusText }
        : {
            stats: data.stats,
            corpusPreview: corpusText,
            externalEndpoint: { configured: false, hostLabel: null },
          }
    );
    handleUpdatePreferences({ customCorpus: corpusText });
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F7F6F2] dark:bg-[#141311] text-[#1C1B18] dark:text-[#F2EFE9]">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(false)}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => {
          setActiveThreadId(id);
          setActiveTab('chat');
        }}
        onNewThread={handleNewThread}
        onDeleteThread={handleDeleteThread}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onOpenSettings={() => setSettingsOpen(true)}
        saveLabel={saveLabel}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* 3-Zone Top Bar Contract */}
        <header className="h-14 shrink-0 flex items-center justify-between gap-8 px-4 sm:px-6 bg-white dark:bg-[#191714] border-b border-[#E5E3DC] dark:border-[#2E2B26]">
          {/* Zone 1: Brand Lockup */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="p-2 rounded-lg text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] hover:bg-[#F7F6F2] dark:hover:bg-[#23201C] transition-colors"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
              {!sidebarOpen && <StudioLogo size={26} />}
              <span className="font-display font-semibold text-base tracking-tight whitespace-nowrap shrink-0">
                {sidebarOpen ? 'Studio Workspace' : 'Vellum AI'}
              </span>
            </div>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="flex items-center gap-6 overflow-x-auto" aria-label="Workspace views">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'chat'
                  ? 'border-[#1F4E43] dark:border-[#4FA892] text-[#1C1B18] dark:text-[#F2EFE9]'
                  : 'border-transparent text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Chat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('model')}
              className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'model'
                  ? 'border-[#1F4E43] dark:border-[#4FA892] text-[#1C1B18] dark:text-[#F2EFE9]'
                  : 'border-transparent text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Assistant Tuning
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'guide'
                  ? 'border-[#1F4E43] dark:border-[#4FA892] text-[#1C1B18] dark:text-[#F2EFE9]'
                  : 'border-transparent text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Build Steps &amp; Files
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E3DC] dark:border-[#2E2B26] text-xs font-medium text-[#1C1B18] dark:text-[#F2EFE9] hover:border-[#1F4E43] dark:hover:border-[#4FA892] transition-colors whitespace-nowrap shrink-0"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          </div>
        </header>

        {activeTab === 'chat' && (
          <ChatView
            thread={activeThread}
            preferences={preferences}
            modelMode={modelMode}
            modelName={modelStatus?.stats.modelName || 'Vellum'}
            isStreaming={isStreaming}
            imageMode={imageMode}
            onToggleImageMode={() => setImageMode((prev) => !prev)}
            errorMessage={chatError}
            onSendMessage={handleSendMessage}
            onStopStreaming={handleStopStreaming}
            onRegenerateLast={handleRegenerateLast}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenGuide={() => setActiveTab('guide')}
          />
        )}

        {activeTab === 'model' && (
          <ModelStudioView
            status={modelStatus}
            modelMode={modelMode}
            onChangeModelMode={setModelMode}
            temperature={temperature}
            onChangeTemperature={setTemperature}
            maxTokens={maxTokens}
            onChangeMaxTokens={setMaxTokens}
            systemDirective={preferences.systemDirective}
            onChangeSystemDirective={(value) =>
              handleUpdatePreferences({ systemDirective: value })
            }
            corpus={preferences.customCorpus}
            onChangeCorpus={(value) => handleUpdatePreferences({ customCorpus: value })}
            onRetrainModel={handleRetrainModel}
          />
        )}

        {activeTab === 'guide' && <BuildGuideView />}
      </div>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
