import { useState, useEffect, useRef } from 'react'
import './App.css'

const API = '/api'

type Todo = {
  id: number
  text: string
  done: number
  created_at: string
}

function ConfirmDialog({
  todo,
  onConfirm,
  onCancel,
}: {
  todo: Todo
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span className="dialog-label">⚠ CONFIRM DELETE</span>
        </div>
        <p className="dialog-body">
          <span className="dialog-ref">#{String(todo.id).padStart(3, '0')}</span>
          <span className="dialog-text">{todo.text}</span>
        </p>
        <div className="dialog-actions">
          <button className="dialog-btn abort" onClick={onCancel}>ABORT</button>
          <button className="dialog-btn confirm" onClick={onConfirm}>CONFIRM</button>
        </div>
      </div>
    </div>
  )
}

function TodoItem({
  todo,
  index,
  onToggle,
  onDelete,
}: {
  todo: Todo
  index: number
  onToggle: (todo: Todo) => void
  onDelete: (id: number) => void
}) {
  const [removing, setRemoving] = useState(false)
  const [confirming, setConfirming] = useState(false)

  function handleConfirm() {
    setConfirming(false)
    setRemoving(true)
    setTimeout(() => onDelete(todo.id), 320)
  }

  return (
    <>
      <li
        className={`todo-item ${todo.done ? 'done' : ''} ${removing ? 'removing' : ''}`}
        style={{ animationDelay: `${index * 40}ms` }}
      >
        <button className="check-btn" onClick={() => onToggle(todo)} aria-label="toggle">
          <span className="check-box">
            {todo.done && (
              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                <path d="M1 4L3.5 6.5L9 1" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
        </button>
        <span className="todo-text">{todo.text}</span>
        <span className="todo-index">#{String(todo.id).padStart(3, '0')}</span>
        <button className="del-btn" onClick={() => setConfirming(true)} aria-label="delete">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M1 1L11 11M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </li>

      {confirming && (
        <ConfirmDialog
          todo={todo}
          onConfirm={handleConfirm}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch(`${API}/todos`)
      .then((r) => r.json())
      .then((data) => {
        setTodos(data)
        setLoading(false)
      })
  }, [])

  async function addTodo(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return
    const todo = await fetch(`${API}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input.trim() }),
    }).then((r) => r.json())
    setTodos([todo, ...todos])
    setInput('')
    inputRef.current?.focus()
  }

  async function toggleTodo(todo: Todo) {
    const updated = await fetch(`${API}/todos/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !todo.done }),
    }).then((r) => r.json())
    setTodos(todos.map((t) => (t.id === todo.id ? updated : t)))
  }

  async function deleteTodo(id: number) {
    await fetch(`${API}/todos/${id}`, { method: 'DELETE' })
    setTodos(todos.filter((t) => t.id !== id))
  }

  const done = todos.filter((t) => t.done).length
  const total = todos.length

  return (
    <div className="app">
      <div className="dot-grid" aria-hidden />

      <header className="header">
        <div className="header-top">
          <span className="sys-label">SYS // TASK CONTROL</span>
          <span className="sys-time">{new Date().toISOString().slice(0, 10)}</span>
        </div>

        <h1 className="title">
          <span className="title-line">TASK</span>
          <span className="title-line accent-line">CTRL</span>
        </h1>

        <div className="metrics">
          <div className="metric">
            <span className="metric-value">{total - done}</span>
            <span className="metric-label">PENDING</span>
          </div>
          <div className="metric-divider" />
          <div className="metric">
            <span className="metric-value">{done}</span>
            <span className="metric-label">DONE</span>
          </div>
          <div className="metric-divider" />
          <div className="metric">
            <span className="metric-value">{total}</span>
            <span className="metric-label">TOTAL</span>
          </div>
          <div className="status-pill">
            <span className="pulse-dot" />
            LIVE
          </div>
        </div>
      </header>

      <div className="divider" />

      <main className="main">
        <form onSubmit={addTodo} className="add-form">
          <span className="prompt">&gt;_</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="INPUT NEW TASK..."
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="submit-btn">
            EXEC
          </button>
        </form>

        {loading ? (
          <div className="state-msg">
            <span className="blink">█</span> LOADING...
          </div>
        ) : total === 0 ? (
          <div className="state-msg">— NO TASKS QUEUED —</div>
        ) : (
          <>
            <div className="list-header">
              <span>ID</span>
              <span>TASK</span>
              <span>REF</span>
            </div>
            <ul className="todo-list">
              {todos.map((todo, i) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  index={i}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                />
              ))}
            </ul>
          </>
        )}
      </main>

      <footer className="footer">
        <span>TASK-CONTROL v1.0.0</span>
        <span>D1 // SQLITE</span>
      </footer>
    </div>
  )
}
