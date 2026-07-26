let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const todoCount = document.getElementById('todoCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

// ============================================
// INITIALIZATION
// ============================================

// Load todos from localStorage on page load
function init() {
    loadTodosFromStorage();
    renderTodos();
    attachEventListeners();
}

// ============================================
// LOCAL STORAGE FUNCTIONS
// Demonstrates: localStorage, JSON.parse, JSON.stringify
// ============================================

function loadTodosFromStorage() {
    // Get data from localStorage
    const storedTodos = localStorage.getItem('todos');
    
    // Parse JSON string to JavaScript object/array
    // If no data exists, initialize with empty array
    if (storedTodos) {
        todos = JSON.parse(storedTodos);
    } else {
        todos = [];
    }
}

function saveTodosToStorage() {
    // Convert JavaScript array to JSON string for storage
    // localStorage can only store strings
    localStorage.setItem('todos', JSON.stringify(todos));
}

// ============================================
// TODO OPERATIONS
// Demonstrates: array methods (push, filter, find, map)
// ============================================

function addTodo(text) {
    const newTodo = {
        id: Date.now(), // Simple unique ID
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // Add to todos array
    todos.push(newTodo);
    
    // Save to localStorage
    saveTodosToStorage();
    
    // Re-render the UI
    renderTodos();
}

function toggleTodo(id) {
    // Find the todo and toggle its completed status
    // Demonstrates: find() method
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodosToStorage();
        renderTodos();
    }
}

function deleteTodo(id) {
    // Filter out the todo with the given id
    // Demonstrates: filter() method - returns new array without the deleted item
    todos = todos.filter(todo => todo.id !== id);
    saveTodosToStorage();
    renderTodos();
}

function clearCompleted() {
    // Keep only active (non-completed) todos
    // Demonstrates: filter() method
    todos = todos.filter(todo => !todo.completed);
    saveTodosToStorage();
    renderTodos();
}

// ============================================
// FILTERING
// Demonstrates: filter() method
// ============================================

function getFilteredTodos() {
    // Filter todos based on current filter
    if (currentFilter === 'active') {
        return todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        return todos.filter(todo => todo.completed);
    }
    // Default: return all todos
    return todos;
}

// ============================================
// RENDERING FUNCTIONS
// Demonstrates: DOM manipulation, innerHTML, textContent, classList
// ============================================

function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    // Clear existing todos
    todoList.innerHTML = '';
    
    // Show/hide empty state
    if (filteredTodos.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        
        // Render each todo
        // Demonstrates: forEach() method - iterates over array
        filteredTodos.forEach(todo => {
            const todoElement = createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
    }
    
    // Update stats
    updateStats();
}

function createTodoElement(todo) {
    // Create todo item element
    const div = document.createElement('div');
    div.className = 'flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 group';
    div.dataset.id = todo.id;
    
    // Using innerHTML to set the content
    // Note: textContent would be safer for user input to prevent XSS,
    // but here we're controlling the content structure
    div.innerHTML = `
        <input 
            type="checkbox" 
            class="todo-checkbox w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
            ${todo.completed ? 'checked' : ''}
        />
        <span class="todo-text flex-1 ${todo.completed ? 'line-through text-gray-400' : 'text-gray-800'}">
            ${escapeHtml(todo.text)}
        </span>
        <button class="delete-btn opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity duration-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
        </button>
    `;
    
    return div;
}

// Escape HTML to prevent XSS attacks
// Demonstrates: textContent vs innerHTML
function escapeHtml(text) {
    const div = document.createElement('div');
    // textContent automatically escapes HTML entities
    div.textContent = text;
    return div.innerHTML;
}

function updateStats() {
    const activeTodos = todos.filter(todo => !todo.completed);
    const count = activeTodos.length;
    
    // Using textContent to set text safely
    // textContent is preferred over innerHTML when setting plain text
    todoCount.textContent = `${count} ${count === 1 ? 'task' : 'tasks'}`;
}

function updateFilterButtons() {
    // Update active filter button styling
    // Demonstrates: classList methods
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === currentFilter) {
            // classList.remove() and classList.add()
            btn.classList.remove('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
            btn.classList.add('bg-indigo-600', 'text-white');
        } else {
            btn.classList.remove('bg-indigo-600', 'text-white');
            btn.classList.add('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
        }
    });
}

// ============================================
// EVENT LISTENERS
// Demonstrates: preventDefault(), event delegation
// ============================================

function attachEventListeners() {
    // Form submit event
    todoForm.addEventListener('submit', handleFormSubmit);
    
    // Event delegation for todo items
    // Using event delegation for better performance
    todoList.addEventListener('click', handleTodoClick);
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', handleFilterClick);
    });
    
    // Clear completed button
    clearCompletedBtn.addEventListener('click', clearCompleted);
}

function handleFormSubmit(e) {
    // Demonstrates: preventDefault() - prevents form from submitting/reloading page
    e.preventDefault();
    
    const text = todoInput.value.trim();
    
    if (text) {
        addTodo(text);
        todoInput.value = ''; // Clear input
        todoInput.focus(); // Keep focus on input
    }
}

function handleTodoClick(e) {
    // Event delegation: handle clicks on todo items
    const todoItem = e.target.closest('[data-id]');
    if (!todoItem) return;
    
    const id = parseInt(todoItem.dataset.id);
    
    // Check if checkbox was clicked
    if (e.target.classList.contains('todo-checkbox')) {
        toggleTodo(id);
    }
    
    // Check if delete button was clicked
    if (e.target.closest('.delete-btn')) {
        deleteTodo(id);
    }
}

function handleFilterClick(e) {
    currentFilter = e.target.dataset.filter;
    updateFilterButtons();
    renderTodos();
}

// ============================================
// CONCEPT DEMONSTRATIONS IN COMMENTS
// ============================================

/*
CONCEPTS COVERED:

1. DOM MANIPULATION:
   - document.getElementById()
   - document.querySelectorAll()
   - createElement()
   - appendChild()
   - innerHTML vs textContent

2. LOCALSTORAGE (not cookies):
   - localStorage.setItem()
   - localStorage.getItem()
   - Persists data even after browser closes
   - Cookies are sent with HTTP requests; localStorage is client-side only

3. JSON.parse vs JSON.stringify:
   - JSON.stringify(): JavaScript object → JSON string (for storage)
   - JSON.parse(): JSON string → JavaScript object (for retrieval)

4. ARRAY METHODS:
   - forEach(): Iterate over array, no return value
   - map(): Transform array items, returns new array
   - filter(): Filter array items based on condition, returns new array
   - find(): Find first item matching condition, returns item or undefined

5. forEach vs for vs map:
   - for: Traditional loop, most flexible
   - forEach: Iterate over array, cleaner syntax, can't break
   - map: Transform array items, returns new array

6. find vs filter:
   - find(): Returns FIRST matching item
   - filter(): Returns ALL matching items in new array

7. preventDefault():
   - Prevents default browser behavior (form submission, link navigation)

8. classList methods:
   - classList.add(): Add class
   - classList.remove(): Remove class
   - classList.toggle(): Toggle class on/off
   - classList.contains(): Check if class exists

9. innerHTML vs textContent vs innerText:
   - innerHTML: Parses HTML, can be XSS risk
   - textContent: Plain text, ignores styling, more secure
   - innerText: Plain text, respects styling (slower)

10. HOISTING:
    - Function declarations are hoisted (can call before declaration)
    - var variables are hoisted but undefined until assignment
    - let/const are hoisted but in "temporal dead zone" until declaration

11. TEMPORAL DEAD ZONE:
    - Time between entering scope and variable declaration
    - let/const can't be accessed during this time
    - Prevents usage before declaration

Example of hoisting:
console.log(x); // undefined (var is hoisted)
var x = 5;

console.log(y); // ReferenceError (temporal dead zone)
let y = 5;
*/

// ============================================
// START THE APP
// ============================================

// Initialize when DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);

// Hoisting demonstration (this function is hoisted)
function demonstrateHoisting() {
    // This function can be called before its declaration
    // because function declarations are hoisted
    console.log('Function declarations are hoisted!');
}

// Can call before declaration due to hoisting
// demonstrateHoisting(); // Uncomment to see it work
