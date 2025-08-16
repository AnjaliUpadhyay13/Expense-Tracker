let income = 0;
    let expenses = [];
    let chart;

    function setIncome() {
        income = parseFloat(document.getElementById("incomeInput").value) || 0;
        updateSummary();
    }

    function addExpense() {
        const category = document.getElementById("expenseCategory").value;
        const amount = parseFloat(document.getElementById("expenseAmount").value) || 0;

        if (category && amount > 0) {
            expenses.push({ category, amount });
            document.getElementById("expenseCategory").value = '';
            document.getElementById("expenseAmount").value = '';
            updateSummary();
            renderExpenses();
            renderChart();
        }
    }

    function deleteExpense(index) {
        expenses.splice(index, 1);
        updateSummary();
        renderExpenses();
        renderChart();
    }

    function updateSummary() {
        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        document.getElementById("totalIncome").innerText = income.toFixed(2);
        document.getElementById("totalExpenses").innerText = totalExpenses.toFixed(2);
        document.getElementById("balance").innerText = (income - totalExpenses).toFixed(2);
    }

    function renderExpenses() {
        const list = document.getElementById("expenseList");
        list.innerHTML = '';
        expenses.forEach((exp, index) => {
            list.innerHTML += `
                <tr>
                    <td>${exp.category}</td>
                    <td>₹${exp.amount.toFixed(2)}</td>
                    <td><button class="delete" onclick="deleteExpense(${index})">Delete</button></td>
                </tr>
            `;
        });
    }

    function renderChart() {
        const ctx = document.getElementById("expenseChart").getContext("2d");
        const categories = [...new Set(expenses.map(exp => exp.category))];
        const amounts = categories.map(cat => 
            expenses.filter(exp => exp.category === cat)
                    .reduce((sum, exp) => sum + exp.amount, 0)
        );

        if (chart) chart.destroy(); // destroy old chart

        chart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: categories,
                datasets: [{
                    label: 'Expenses',
                    data: amounts,
                    backgroundColor: [
                        '#ff6384', '#36a2eb', '#ffce56', '#4bc0c0',
                        '#9966ff', '#ff9f40', '#8dd3c7', '#f8b195'
                    ]
                }]
            }
        });
    }
    async function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text("Expense Tracker Summary", 14, 20);

    // Summary text
    const incomeVal = document.getElementById("totalIncome").innerText;
    const expenseVal = document.getElementById("totalExpenses").innerText;
    const balanceVal = document.getElementById("balance").innerText;

    doc.setFontSize(12);
    doc.text(`Total Income: ₹${incomeVal}`, 14, 35);
    doc.text(`Total Expenses: ₹${expenseVal}`, 14, 45);
    doc.text(`Balance: ₹${balanceVal}`, 14, 55);

    // Expense table header
    doc.text("Expenses:", 14, 70);

    // Collect expense rows
    let startY = 80;
    expenses.forEach((exp, index) => {
        doc.text(`${index + 1}. ${exp.category} - ₹${exp.amount.toFixed(2)}`, 14, startY);
        startY += 8;
    });

    // Add Chart image
    const chartCanvas = document.getElementById("expenseChart");
    const chartImg = chartCanvas.toDataURL("image/png", 1.0);
    doc.addImage(chartImg, "PNG", 120, 35, 80, 80);

    // Save PDF
    doc.save("Expense_Summary.pdf");
}