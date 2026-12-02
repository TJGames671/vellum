export type CodeLanguage =
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'react'
  | 'html'
  | 'sql'
  | 'java'
  | 'rust'
  | 'go'
  | 'cpp'
  | 'bash';

export interface CodeGenerationResult {
  intro: string;
  languageLabel: string;
  fenceLang: string;
  code: string;
  outro: string;
  extraBlock?: { fenceLang: string; code: string };
}

function detectLanguage(lower: string, previousAssistantText?: string): CodeLanguage {
  const hasCodeCue =
    /\b(code|coding|script|function|method|class|program|snippet|component|hook|app|ui|style|css|html|tailwind|api|endpoint|server|database|query|compile|debug|write|create|build|implement)\b/i.test(
      lower
    );

  if (/\b(python|py|fastapi|django|flask|pandas)\b/i.test(lower)) return 'python';
  if (
    /\b(react\.?js|tsx|jsx|usestate|useeffect)\b/i.test(lower) ||
    (/\breact\b/i.test(lower) &&
      /\b(component|hook|state|props|app|ui|code|frontend|typescript|javascript)\b/i.test(lower) &&
      !/\b(react\s+(?:to|with)|chemical|vinegar|allergic|reaction)\b/i.test(lower))
  ) {
    return 'react';
  }
  if (/\b(typescript|ts)\b/i.test(lower)) return 'typescript';
  if (/\b(sql|postgres|postgresql|sqlite|select\s+from|database query)\b/i.test(lower)) return 'sql';
  if (
    /\b(html|css|navbar|landing page|webpage)\b/i.test(lower) ||
    (/\b(button|card)\b/i.test(lower) && /\b(html|css|ui|web|style|component|code|tailwind)\b/i.test(lower))
  ) {
    return 'html';
  }
  if (/\bjava\b/i.test(lower) && !/\bjavascript\b/i.test(lower)) return 'java';
  if (/\brust\b/i.test(lower) && (hasCodeCue || /\b(in\s+rust|rust\s+lang|cargo|fn\s+main)\b/i.test(lower))) {
    return 'rust';
  }
  if (/\b(golang|go\s+code|in\s+go)\b/i.test(lower)) return 'go';
  if (/\b(c\+\+|cpp)\b/i.test(lower)) return 'cpp';
  if (
    /\b(bash|zsh|sh\s+script|shell\s+script|linux\s+command|terminal\s+command)\b/i.test(lower) ||
    (/\b(shell|terminal)\b/i.test(lower) && /\b(script|command|code)\b/i.test(lower))
  ) {
    return 'bash';
  }
  if (
    /\b(javascript|js|node\.?js|express\.?js)\b/i.test(lower) ||
    (/\b(node|express)\b/i.test(lower) && hasCodeCue)
  ) {
    return 'javascript';
  }

  // Inherit language from the previous turn if user says e.g. "write a loop" or "make a calculator"
  if (previousAssistantText) {
    if (/```python/i.test(previousAssistantText)) return 'python';
    if (/```tsx/i.test(previousAssistantText)) return 'react';
    if (/```typescript/i.test(previousAssistantText)) return 'typescript';
    if (/```sql/i.test(previousAssistantText)) return 'sql';
    if (/```rust/i.test(previousAssistantText)) return 'rust';
    if (/```java/i.test(previousAssistantText)) return 'java';
  }
  return 'python';
}

function pick<T>(items: T[], seed: number): T {
  return items[Math.abs(seed) % items.length];
}

function extractCustomFunctionIdea(prompt: string): string | null {
  const m = prompt.match(/(?:function|script|code|program)\s+(?:to|that|for)\s+([^.!?\n]{3,60})/i);
  return m ? m[1].trim() : null;
}

export function isCodingQuery(lower: string): boolean {
  // Unambiguous programming languages & terms
  if (
    /\b(code|coding|programming|snippet|algorithm|regex|hello world|fibonacci|palindrome|factorial|binary search|python|javascript|js|typescript|ts|fastapi|django|flask|pandas|usestate|useeffect|jsx|tsx|html|css|sql|postgres|postgresql|sqlite|golang|c\+\+|cpp|bash|zsh|node\.?js|express\.?js|react\.?js|reactjs)\b/i.test(
      lower
    )
  ) {
    return true;
  }

  // Reject non-programming everyday idioms when no unambiguous language/code keyword matched above
  if (
    /\b(prime minister|amazon prime|prime rib|prime time|credit card|debit card|gift card|playing card|business card|id card|sort of|what sort|kind of|react with|react to|chemical reaction|belly button|panic button|iron rust|birthday bash)\b/i.test(
      lower
    )
  ) {
    return false;
  }

  // Explicit multi-word coding tasks
  if (
    /\b(for loop|while loop|todo app|to-do app|landing page|web page|webpage|rest api|api endpoint|express server|number guessing|password generator|read a file|write a file|parse json|parse csv|react component|react app|in rust|rust code|in java|java code|shell script)\b/i.test(
      lower
    )
  ) {
    return true;
  }

  // Ambiguous task words only trigger coding when paired with explicit programming/creation intent
  const hasBuildIntent = /\b(write|create|build|make|implement|generate|show me|give me)\s+(?:a|an|the|me\s+a|some)?\s*/i.test(
    lower
  );
  if (
    hasBuildIntent &&
    /\b(program|script|function|method|class|loop|calculator|todo|navbar|button|card|api|endpoint|server|query|component|guessing game|dice|timer|countdown|password|sort|sorting|reverse|prime|json|csv)\b/i.test(
      lower
    )
  ) {
    return true;
  }

  return false;
}

export function synthesizeCodeReply(
  prompt: string,
  previousAssistantText: string | undefined,
  seed: number,
  isConcise: boolean
): CodeGenerationResult | null {
  const lower = prompt.toLowerCase();
  if (!isCodingQuery(lower)) return null;

  const lang = detectLanguage(lower, previousAssistantText);
  const idea = extractCustomFunctionIdea(prompt);

  // Task detection
  const wantsHello = /\bhello\s*world\b/i.test(lower);
  const wantsCalc = /\b(calculator|calc|add and subtract|arithmetic)\b/i.test(lower);
  const wantsFib = /\bfibonacci\b/i.test(lower);
  const wantsPrime = /\bprime\b/i.test(lower);
  const wantsFactorial = /\bfactorial\b/i.test(lower);
  const wantsPalindrome = /\bpalindrome\b/i.test(lower);
  const wantsReverse = /\breverse\b/i.test(lower);
  const wantsSort = /\b(sort|sorting)\b/i.test(lower);
  const wantsSearch = /\bbinary search\b/i.test(lower);
  const wantsPassword = /\bpassword\b/i.test(lower);
  const wantsGame = /\b(guess|guessing|game|dice|rock paper)\b/i.test(lower);
  const wantsTimer = /\b(timer|countdown|clock)\b/i.test(lower);
  const wantsEvenOdd = /\b(even|odd)\b/i.test(lower);
  const wantsMaxMin = /\b(largest|biggest|max|maximum|smallest|min)\b/i.test(lower);
  const wantsSumAvg = /\b(sum|total|average|mean)\b/i.test(lower);
  const wantsDedupe = /\b(duplicate|duplicates|unique|dedupe)\b/i.test(lower);
  const wantsWordCount = /\b(word count|count words|frequency|occurrence)\b/i.test(lower);
  const wantsLoop = /\b(loop|for loop|while loop|iterate)\b/i.test(lower);
  const wantsClass = /\b(class|object|oop)\b/i.test(lower);
  const wantsJsonFile = /\b(json|csv|file|read file|write file)\b/i.test(lower);
  const wantsApi = /\b(api|fetch|request|server|endpoint|express|fastapi)\b/i.test(lower);
  const wantsRegex = /\b(regex|email validation|validate email)\b/i.test(lower);
  const wantsTodo = /\b(todo|to-do|task list)\b/i.test(lower);

  // Python synthesis
  if (lang === 'python') {
    let code = '';
    let topicNote = '';

    if (wantsHello) {
      topicNote = 'Printing a quick greeting and asking for someone’s name';
      code = `name = input("What's your name? ").strip() or "world"\nprint(f"Hello, {name}!")`;
    } else if (wantsCalc) {
      topicNote = 'A clean calculator that handles basic operations and avoids dividing by zero';
      code = `def calculate(a: float, op: str, b: float) -> float:
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "/":
        if b == 0:
            raise ValueError("Cannot divide by zero")
        return a / b
    raise ValueError(f"Unknown operator: {op}")

print(calculate(12, "*", 8))  # 96`;
    } else if (wantsGame) {
      topicNote = 'A quick number-guessing game in the terminal';
      code = `import random

secret = random.randint(1, 20)
attempts = 0

while True:
    guess = int(input("Guess a number (1-20): "))
    attempts += 1
    if guess < secret:
        print("Too low!")
    elif guess > secret:
        print("Too high!")
    else:
        print(f"Nice, you got it in {attempts} tries!")
        break`;
    } else if (wantsPassword) {
      topicNote = 'Generating a strong random password using Python’s built-in `secrets` module (safer than `random`)';
      code = `import secrets
import string

def generate_password(length: int = 16) -> str:
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    return "".join(secrets.choice(alphabet) for _ in range(length))

print(generate_password())`;
    } else if (wantsPrime) {
      topicNote = 'Checking whether a number is prime efficiently up to its square root';
      code = `def is_prime(n: int) -> bool:
    if n < 2:
        return False
    for divisor in range(2, int(n ** 0.5) + 1):
        if n % divisor == 0:
            return False
    return True

primes = [n for n in range(1, 30) if is_prime(n)]
print(primes)  # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]`;
    } else if (wantsFib) {
      topicNote = 'Generating the Fibonacci sequence cleanly without slow recursion';
      code = `def fibonacci(count: int) -> list[int]:
    seq = []
    a, b = 0, 1
    for _ in range(count):
        seq.append(a)
        a, b = b, a + b
    return seq

print(fibonacci(10))  # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`;
    } else if (wantsFactorial) {
      topicNote = 'Calculating a factorial cleanly (plus Python has `math.factorial` built in)';
      code = `def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("Factorial isn't defined for negative numbers")
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

print(factorial(6))  # 720`;
    } else if (wantsPalindrome) {
      topicNote = 'Checking palindromes while ignoring capitalization and punctuation';
      code = `def is_palindrome(text: str) -> bool:
    cleaned = "".join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]

print(is_palindrome("A man, a plan, a canal: Panama"))  # True`;
    } else if (wantsReverse) {
      topicNote = 'Reversing a string or list cleanly using slicing';
      code = `text = "hello world"
reversed_text = text[::-1]
reversed_words = " ".join(text.split()[::-1])

print(reversed_text)   # "dlrow olleh"
print(reversed_words)  # "world hello"`;
    } else if (wantsSort) {
      topicNote = 'Sorting lists or dictionaries in Python using `sorted()`';
      code = `nums = [42, 7, 19, 3, 25]
print(sorted(nums))                # [3, 7, 19, 25, 42]
print(sorted(nums, reverse=True))  # [42, 25, 19, 7, 3]

items = [{"name": "Sam", "score": 88}, {"name": "Kai", "score": 95}]
top_first = sorted(items, key=lambda x: x["score"], reverse=True)
print(top_first)`;
    } else if (wantsSearch) {
      topicNote = 'A binary search that finds an item in a sorted list in `O(log n)` time';
      code = `def binary_search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(binary_search([2, 5, 8, 12, 16, 23], 16))  # 4`;
    } else if (wantsEvenOdd) {
      topicNote = 'Checking or filtering even and odd numbers';
      code = `def is_even(n: int) -> bool:
    return n % 2 == 0

numbers = [1, 2, 3, 4, 5, 6]
evens = [n for n in numbers if is_even(n)]
print(evens)  # [2, 4, 6]`;
    } else if (wantsMaxMin) {
      topicNote = 'Finding the largest and smallest values in a list';
      code = `def find_extremes(nums: list[float]) -> tuple[float, float]:
    if not nums:
        raise ValueError("List cannot be empty")
    return max(nums), min(nums)

biggest, smallest = find_extremes([14, 3, 89, 27])
print(f"Max: {biggest}, Min: {smallest}")`;
    } else if (wantsSumAvg) {
      topicNote = 'Calculating the total and average of a list of numbers';
      code = `scores = [84, 92, 78, 95, 88]
total = sum(scores)
average = total / len(scores)
print(f"Total: {total}, Average: {average:.2f}")`;
    } else if (wantsDedupe) {
      topicNote = 'Removing duplicates while keeping the original order';
      code = `items = ["apple", "banana", "apple", "orange", "banana"]
unique_items = list(dict.fromkeys(items))
print(unique_items)  # ['apple', 'banana', 'orange']`;
    } else if (wantsWordCount) {
      topicNote = 'Counting how often each word appears using `Counter`';
      code = `from collections import Counter

sentence = "python makes counting words really clean and python makes reading easy"
counts = Counter(sentence.lower().split())
print(counts.most_common(3))  # [('python', 2), ('makes', 2), ('counting', 1)]`;
    } else if (wantsTimer) {
      topicNote = 'A simple terminal countdown timer';
      code = `import time

def countdown(seconds: int) -> None:
    for remaining in range(seconds, 0, -1):
        print(f"{remaining}...", end="\\r", flush=True)
        time.sleep(1)
    print("Time's up!")

countdown(5)`;
    } else if (wantsLoop) {
      topicNote = 'Looping over items with `enumerate()` and `range()`';
      code = `fruits = ["mango", "berry", "peach"]
for index, fruit in enumerate(fruits, start=1):
    print(f"{index}. {fruit.title()}")`;
    } else if (wantsClass) {
      topicNote = 'A clean Python dataclass (saves boilerplate over manual `__init__`)';
      code = `from dataclasses import dataclass

@dataclass
class Task:
    title: str
    done: bool = False

    def complete(self) -> None:
        self.done = True

t = Task("Write unit tests")
t.complete()
print(t)`;
    } else if (wantsJsonFile) {
      topicNote = 'Reading and writing JSON files safely with `pathlib`';
      code = `import json
from pathlib import Path

path = Path("settings.json")
data = {"theme": "warm-light", "autosave": True}

path.write_text(json.dumps(data, indent=2), encoding="utf-8")
loaded = json.loads(path.read_text(encoding="utf-8"))
print(loaded["theme"])`;
    } else if (wantsApi) {
      topicNote = 'A lightweight FastAPI endpoint you can run locally';
      code = `from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class ChatInput(BaseModel):
    message: str

@app.post("/api/echo")
def echo(payload: ChatInput):
    return {"received": payload.message, "length": len(payload.message)}`;
    } else if (wantsRegex) {
      topicNote = 'Validating an email format with `re`';
      code = `import re

EMAIL_RE = re.compile(r"^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")

def is_valid_email(email: str) -> bool:
    return bool(EMAIL_RE.match(email.strip()))

print(is_valid_email("alex@example.com"))  # True`;
    } else if (wantsTodo) {
      topicNote = 'A minimal interactive to-do helper in Python';
      code = `todos: list[str] = []

def add_task(task: str) -> None:
    if task.strip():
        todos.append(task.strip())

add_task("Review notes")
add_task("Push latest code")
for i, item in enumerate(todos, 1):
    print(f"[ ] {i}. {item}")`;
    } else {
      // Dynamic general Python sample adapted cleanly
      const variants = [
        {
          note: idea
            ? `Here’s a clean starting pattern in Python for **${idea}**`
            : 'Here’s a practical, modern Python starter pattern using functions and list comprehensions',
          snippet: `def summarize_numbers(values: list[float]) -> dict[str, float]:
    if not values:
        return {"count": 0, "total": 0, "average": 0}
    total = sum(values)
    return {
        "count": len(values),
        "total": total,
        "average": round(total / len(values), 2),
    }

print(summarize_numbers([10, 24, 18, 32]))`,
        },
        {
          note: idea
            ? `A clean way to structure **${idea}** in Python`
            : 'Here’s a readable Python example showing functions, dictionaries, and formatting',
          snippet: `def greet_all(names: list[str]) -> list[str]:
    return [f"Hey {name.strip().title()}, welcome!" for name in names if name.strip()]

for line in greet_all(["sam", "maya", "leo"]):
    print(line)`,
        },
      ];
      const chosen = pick(variants, seed);
      topicNote = chosen.note;
      code = chosen.snippet;
    }

    const intro =
      topicNote.startsWith('Here') || topicNote.startsWith('A clean')
        ? `${topicNote}:`
        : pick(
            [
              `Sure—here’s a clean Python way to handle that (${topicNote.toLowerCase()}):`,
              `Here you go. This covers ${topicNote.toLowerCase()}:`,
              `You can write that pretty cleanly in Python—here’s ${topicNote.toLowerCase()}:`,
            ],
            seed
          );

    const outro = isConcise
      ? ''
      : pick(
          [
            `If you have specific inputs or edge cases in mind, let me know and I can adjust it.`,
            `Want me to tweak this for a specific dataset, add CLI input, or walk through how any line works?`,
            `Tell me if you’re aiming for a different behavior and we can reshape it.`,
          ],
          seed + 1
        );

    return {
      intro,
      languageLabel: 'Python',
      fenceLang: 'python',
      code,
      outro,
    };
  }

  if (lang === 'sql') {
    const code = /\bjoin\b/i.test(lower)
      ? `SELECT u.name, COUNT(t.id) AS thread_count
FROM users u
LEFT JOIN threads t ON t.user_id = u.id
GROUP BY u.id, u.name
ORDER BY thread_count DESC;`
      : `SELECT id, title, updated_at
FROM conversations
WHERE user_id = $1
ORDER BY updated_at DESC
LIMIT 20;`;
    return {
      intro: pick(
        [
          `Here’s a clean, parameterized SQL query you can adapt to your table:`,
          `Here’s a solid SQL pattern (using placeholders so it stays safe from SQL injection):`,
        ],
        seed
      ),
      languageLabel: 'SQL',
      fenceLang: 'sql',
      code,
      outro: isConcise ? '' : `Share your actual table or column names if you'd like me to tailor the query.`,
    };
  }

  if (lang === 'react') {
    const code = wantsTodo
      ? `import { useState } from "react";

export function TaskList() {
  const [tasks, setTasks] = useState<string[]>([]);
  const [text, setText] = useState("");

  const addTask = () => {
    const clean = text.trim();
    if (!clean) return;
    setTasks((prev) => [clean, ...prev]);
    setText("");
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task..."
        />
        <button type="button" onClick={addTask}>Add</button>
      </div>
      <ul>
        {tasks.map((task, idx) => (
          <li key={idx}>{task}</li>
        ))}
      </ul>
    </div>
  );
}`
      : `import { useState } from "react";

export function CounterCard({ label = "Clicks" }: { label?: string }) {
  const [count, setCount] = useState(0);

  return (
    <div className="rounded-xl border p-4">
      <p>{label}: <strong>{count}</strong></p>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Increment
      </button>
    </div>
  );
}`;
    return {
      intro: `Here’s a clean React + TypeScript component using \`useState\`:`,
      languageLabel: 'React',
      fenceLang: 'tsx',
      code,
      outro: isConcise ? '' : `Let me know what props, styling, or behavior you'd like it to support.`,
    };
  }

  if (lang === 'html') {
    const htmlCode = `<section class="card-grid">
  <article class="card">
    <h2>Clean Layout</h2>
    <p>Responsive columns with comfortable spacing and clear contrast.</p>
    <button type="button" class="btn">Continue</button>
  </article>
</section>`;
    const cssCode = `.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}
.card {
  padding: 20px;
  border-radius: 14px;
  border: 1px solid #e5e3dc;
  background: #ffffff;
}
.btn {
  margin-top: 12px;
  padding: 10px 16px;
  border: 0;
  border-radius: 8px;
  background: #1f4e43;
  color: #ffffff;
  cursor: pointer;
}`;
    return {
      intro: `Here’s a clean responsive HTML & CSS layout you can drop right into a page:`,
      languageLabel: 'HTML & CSS',
      fenceLang: 'html',
      code: htmlCode,
      extraBlock: { fenceLang: 'css', code: cssCode },
      outro: isConcise ? '' : `Want a navbar, dark mode variables, or form styling added to this?`,
    };
  }

  if (lang === 'java') {
    return {
      intro: `Here’s a clean Java example using streams and modern \`List.of\`:`,
      languageLabel: 'Java',
      fenceLang: 'java',
      code: `import java.util.List;

public class Main {
    public static int sumEven(List<Integer> numbers) {
        return numbers.stream()
            .filter(n -> n % 2 == 0)
            .mapToInt(Integer::intValue)
            .sum();
    }

    public static void main(String[] args) {
        System.out.println(sumEven(List.of(1, 2, 3, 4, 6))); // 12
    }
}`,
      outro: isConcise ? '' : `Tell me what class or problem you're working on if you want to customize it.`,
    };
  }

  if (lang === 'rust') {
    return {
      intro: `Here’s an idiomatic Rust snippet using slices and \`Option\`:`,
      languageLabel: 'Rust',
      fenceLang: 'rust',
      code: `fn find_max(nums: &[i32]) -> Option<i32> {
    nums.iter().copied().max()
}

fn main() {
    let values = [12, 45, 7, 29];
    match find_max(&values) {
        Some(max) => println!("Max value: {max}"),
        None => println!("Empty slice"),
    }
}`,
      outro: isConcise ? '' : `Let me know what you're building in Rust and we can expand it.`,
    };
  }

  if (lang === 'go') {
    return {
      intro: `Here’s a clean Go helper function:`,
      languageLabel: 'Go',
      fenceLang: 'go',
      code: `package main

import "fmt"

func filterPositive(nums []int) []int {
	var out []int
	for _, n := range nums {
		if n > 0 {
			out = append(out, n)
		}
	}
	return out
}

func main() {
	fmt.Println(filterPositive([]int{-3, 4, 0, 9})) // [4 9]
}`,
      outro: isConcise ? '' : `Happy to adapt this into an HTTP handler or CLI command if you need one.`,
    };
  }

  if (lang === 'cpp') {
    return {
      intro: `Here’s a modern C++ example using \`std::vector\` and range-based loops:`,
      languageLabel: 'C++',
      fenceLang: 'cpp',
      code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums = {3, 8, 15, 22};
    int sum = 0;
    for (int n : nums) sum += n;
    std::cout << "Sum: " << sum << "\\n";
    return 0;
}`,
      outro: isConcise ? '' : `Let me know what specific algorithm or data structure you want in C++.`,
    };
  }

  if (lang === 'bash') {
    return {
      intro: `Here’s a clean Bash script with safe defaults (\`set -euo pipefail\`):`,
      languageLabel: 'Bash',
      fenceLang: 'bash',
      code: `#!/usr/bin/env bash
set -euo pipefail

target_dir="\${1:-.}"
echo "Listing .ts and .js files in $target_dir:"
find "$target_dir" -maxdepth 2 -type f \\( -name "*.ts" -o -name "*.js" \\)`,
      outro: isConcise ? '' : `Tell me what task you want to automate in the shell.`,
    };
  }

  if (lang === 'typescript') {
    const tsCode = wantsSort
      ? `const users = [
  { name: "Sam", score: 88 },
  { name: "Kai", score: 95 },
];

const ranked = [...users].sort((a, b) => b.score - a.score);
console.log(ranked);`
      : `async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}`;
    return {
      intro: `Here’s a clean, strongly typed TypeScript helper:`,
      languageLabel: 'TypeScript',
      fenceLang: 'typescript',
      code: tsCode,
      outro: isConcise ? '' : `Let me know what types or extra behavior you want to add.`,
    };
  }

  // JavaScript
  const jsCode = wantsCalc
    ? `function calculate(a, op, b) {
  const ops = { "+": a + b, "-": a - b, "*": a * b, "/": b !== 0 ? a / b : NaN };
  if (!(op in ops)) throw new Error(\`Unsupported operator: \${op}\`);
  return ops[op];
}

console.log(calculate(12, "*", 8)); // 96`
    : wantsSort
      ? `const nums = [42, 7, 19, 3, 25];
const ascending = [...nums].sort((a, b) => a - b);
console.log(ascending); // [3, 7, 19, 25, 42]`
      : wantsDedupe
        ? `const items = ["apple", "banana", "apple", "orange"];
const unique = [...new Set(items)];
console.log(unique); // ["apple", "banana", "orange"]`
        : wantsPalindrome
          ? `function isPalindrome(text) {
  const clean = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return clean === [...clean].reverse().join("");
}

console.log(isPalindrome("Racecar")); // true`
          : `async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}`;

  return {
    intro: pick(
      [
        `Here’s a clean JavaScript approach you can use right away:`,
        `Here you go—this keeps the JavaScript side concise and safe:`,
      ],
      seed
    ),
    languageLabel: 'JavaScript',
    fenceLang: 'javascript',
    code: jsCode,
    outro: isConcise ? '' : `Let me know if you want to adapt this for Node.js, TypeScript, or the browser.`,
  };
}
