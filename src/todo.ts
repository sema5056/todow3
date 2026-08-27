interface Task {
    id: number;
    text: string;
    completed: boolean;
    createdAt: number;
}

type FilterValue = 'all' | 'active' | 'completed';

let tasks: Task[] = [];
let currentFilter: FilterValue = 'all';
function addTask(text: string): void {
    const id=Date.now()
    const task: Task = {
        id,
        text,
        completed: false,
        createdAt: id
    };

    tasks.push(task);
}
function deleteTask(id: number): void {
    tasks = tasks.filter(task => task.id !== id);
}
function toggleTask(id: number): void {
    const task = tasks.find(task => task.id === id);

    if (task) {
        task.completed = !task.completed;
    }
}
function filterTasks(filter: FilterValue): Task[] {
    if (filter === 'active') {
        return tasks.filter(task => !task.completed);
    }

    if (filter === 'completed') {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}
function loadFromStorage<T>(key: string): T | null {
    const data = localStorage.getItem(key);

    if (!data) {
        return null;
    }

    return JSON.parse(data) as T;
}
function saveToStorage<T>(key: string, data: T): void {
    localStorage.setItem(key, JSON.stringify(data));
}
const savedTasks = loadFromStorage<Task[]>('tasks');

if (savedTasks) {
    tasks = savedTasks;
}
const taskInput = document.querySelector<HTMLInputElement>('#taskInput');
const addButton = document.querySelector<HTMLButtonElement>('#addButton');
const taskList = document.querySelector<HTMLUListElement>('#taskList');
const counter = document.querySelector<HTMLParagraphElement>('#counter');
const deleteCompletedButton =
    document.querySelector<HTMLButtonElement>('#deleteCompleted');
function renderTasks(): void {
    if (!taskList) {
        return;
    }

    taskList.innerHTML = '';

    const visibleTasks = filterTasks(currentFilter);

    visibleTasks.forEach(task => {
        const li = document.createElement('li');

        li.innerHTML = `
            <span>${task.text}</span>
            <button data-id="${task.id}">✓</button>
            <button data-delete-id="${task.id}">Удалить</button>
        `;

        if (task.completed) {
            li.style.textDecoration = 'line-through';
        }

        taskList.appendChild(li);
    });

    updateCounter();
}
function updateCounter(): void {
    if (!counter) {
        return;
    }

    const activeTasks = tasks.filter(task => !task.completed).length;

    counter.textContent = `Осталось: ${activeTasks} задач`;
}
addButton?.addEventListener('click', () => {
    if (!taskInput) {
        return;
    }

    const text = taskInput.value.trim();

    if (!text) {
        return;
    }

    addTask(text);
    saveToStorage<Task[]>('tasks', tasks);

    taskInput.value = '';
    renderTasks();
});
taskInput?.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
        addButton?.click();
    }
});
taskList?.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;

    if (!(target instanceof HTMLButtonElement)) {
        return;
    }

    const id = Number(target.dataset.id);
    const deleteId = Number(target.dataset.deleteId);

    if (target.dataset.id) {
        toggleTask(id);
        saveToStorage<Task[]>('tasks', tasks);
        renderTasks();
    }

    if (target.dataset.deleteId) {
        deleteTask(deleteId);
        saveToStorage<Task[]>('tasks', tasks);
        renderTasks();
    }
});
const filterButtons = document.querySelectorAll<HTMLButtonElement>('[data-filter]');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter;

        if (
            filter === 'all' ||
            filter === 'active' ||
            filter === 'completed'
        ) {
            currentFilter = filter;
            renderTasks();
        }
    });
});
deleteCompletedButton?.addEventListener('click', () => {
    tasks = tasks.filter(task => !task.completed);

    saveToStorage<Task[]>('tasks', tasks);
    renderTasks();
});
renderTasks();