let transactions = [];

const transactionForm = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');
const totalBalanceElement = document.getElementById('total-balance');
const totalIncomeElement = document.getElementById('total-income');
const totalExpenseElement = document.getElementById('total-expense');
const inputText = document.getElementById('input-text');
const inputAmount = document.getElementById('input-amount');

document.addEventListener('DOMContentLoaded', () => {
    loadTransactions();
    updateUI();
    
    transactionForm.addEventListener('submit', addTransaction);
});

function addTransaction(e) {
    e.preventDefault();
    
    const text = inputText.value.trim();
    const amount = parseFloat(inputAmount.value);
    const type = document.querySelector('input[name="type"]:checked').value;
    
    if (!text) {
        alert('Пожалуйста, введите название операции');
        return;
    }
    
    if (!amount || amount <= 0) {
        alert('Пожалуйста, введите корректную сумму (больше 0)');
        return;
    }
    
    const transaction = {
        id: generateId(),
        text: text,
        amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
        type: type,
        date: new Date().toLocaleString('ru-RU')
    };
    
    transactions.unshift(transaction);
    
    saveTransactions();
    
    updateUI();
    
    transactionForm.reset();
    document.querySelector('input[value="expense"]').checked = true;
    
    inputText.focus();
}

function deleteTransaction(id) {
    if (confirm('Вы уверены, что хотите удалить эту операцию?')) {
        transactions = transactions.filter(transaction => transaction.id !== id);
        saveTransactions();
        updateUI();
    }
}

function updateUI() {
    transactionList.innerHTML = '';
    
    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <li class="text-center text-slate-400 py-4 text-sm italic empty-message">
                История операций пуста
            </li>
        `;
    } else {
        transactions.forEach(transaction => {
            const listItem = document.createElement('li');
            listItem.className = `flex justify-between items-center bg-white p-4 rounded-xl border-l-4 shadow-sm transition-all hover:shadow-md ${
                transaction.amount > 0 ? 'border-emerald-500' : 'border-rose-500'
            }`;
            
            listItem.innerHTML = `
                <div class="flex flex-col flex-1">
                    <span class="font-bold text-slate-700">${transaction.text}</span>
                    <div class="flex items-center gap-2">
                        <span class="text-xs text-slate-400">${transaction.date}</span>
                        <span class="text-xs px-2 py-0.5 rounded-full ${
                            transaction.type === 'income' 
                            ? 'bg-emerald-100 text-emerald-700' 
                            : 'bg-rose-100 text-rose-700'
                        }">
                            ${transaction.type === 'income' ? 'Доход' : 'Расход'}
                        </span>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <span class="font-bold text-lg ${
                        transaction.amount > 0 
                        ? 'text-emerald-500' 
                        : 'text-rose-500'
                    }">
                        ${transaction.amount > 0 ? '+ ' : '- '}${Math.abs(transaction.amount)} ₽
                    </span>
                    <button 
                        onclick="deleteTransaction('${transaction.id}')" 
                        class="text-slate-300 hover:text-rose-500 transition-colors text-xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-rose-50">
                        ✕
                    </button>
                </div>
            `;
            
            transactionList.appendChild(listItem);
        });
    }
    
    updateTotals();
}

function updateTotals() {
    const amounts = transactions.map(transaction => transaction.amount);
    
    const total = amounts.reduce((acc, item) => acc + item, 0);
    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => acc + item, 0);
    const expense = amounts
        .filter(item => item < 0)
        .reduce((acc, item) => acc + item, 0);
    
    totalBalanceElement.textContent = `${formatCurrency(total)} ₽`;
    totalIncomeElement.textContent = `+${formatCurrency(income)} ₽`;
    totalExpenseElement.textContent = `${formatCurrency(expense)} ₽`;
    
    if (total > 0) {
        totalBalanceElement.className = 'text-4xl font-bold mb-4 text-emerald-400';
    } else if (total < 0) {
        totalBalanceElement.className = 'text-4xl font-bold mb-4 text-rose-400';
    } else {
        totalBalanceElement.className = 'text-4xl font-bold mb-4 text-indigo-300';
    }
}

function formatCurrency(amount) {
    const roundedAmount = Math.abs(amount).toFixed(2);
    
    return roundedAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function saveTransactions() {
    localStorage.setItem('walletTransactions', JSON.stringify(transactions));
}

function loadTransactions() {
    const savedTransactions = localStorage.getItem('walletTransactions');
    
    if (savedTransactions) {
        try {
            transactions = JSON.parse(savedTransactions);
        } catch (error) {
            console.error('Ошибка загрузки транзакций:', error);
            transactions = [];
        }
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target === inputText || e.target === inputAmount)) {
        return;
    }
});