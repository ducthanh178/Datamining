let priceChart = null;

// Load products and regions on page load
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadRegions();
    
    // Set default date range (last 6 months)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 6);
    
    document.getElementById('end-date').value = endDate.toISOString().split('T')[0];
    document.getElementById('start-date').value = startDate.toISOString().split('T')[0];
});

// Load products
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();
        const select = document.getElementById('history-product');
        
        data.products.forEach(product => {
            const option = document.createElement('option');
            option.value = product;
            option.textContent = product;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Load regions
async function loadRegions() {
    try {
        const response = await fetch('/api/regions');
        const data = await response.json();
        const select = document.getElementById('history-region');
        
        data.regions.forEach(region => {
            const option = document.createElement('option');
            option.value = region;
            option.textContent = region;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading regions:', error);
    }
}

// Handle form submission
document.getElementById('historyForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const product = document.getElementById('history-product').value;
    const region = document.getElementById('history-region').value;
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    
    const button = document.querySelector('#historyForm button[type="submit"]');
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tìm kiếm...';
    
    try {
        const response = await fetch('/api/history', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ product, region, start_date: startDate, end_date: endDate })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            document.getElementById('result-count').textContent = data.count;
            displayHistory(data.data);
            document.getElementById('history-results').style.display = 'block';
        } else {
            alert('Lỗi: ' + data.error);
        }
    } catch (error) {
        alert('Lỗi kết nối: ' + error.message);
    } finally {
        button.disabled = false;
        button.innerHTML = '<i class="fas fa-search"></i> Tìm Kiếm';
    }
});

// Display history data
function displayHistory(data) {
    if (data.length === 0) {
        document.getElementById('history-results').style.display = 'none';
        return;
    }
    
    // Update table
    const tbody = document.getElementById('history-table-body');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(item.date)}</td>
            <td>${item.name}</td>
            <td>${item.region}</td>
            <td>${formatPrice(item.price)}</td>
        `;
        tbody.appendChild(row);
    });
    
    // Update chart
    updateChart(data);
}

// Update chart
function updateChart(data) {
    const ctx = document.getElementById('priceChart').getContext('2d');
    
    // Sort by date
    const sortedData = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const labels = sortedData.map(item => formatDate(item.date));
    const prices = sortedData.map(item => item.price);
    
    if (priceChart) {
        priceChart.destroy();
    }
    
    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Giá (VNĐ/kg)',
                data: prices,
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Biểu Đồ Giá Theo Thời Gian'
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: {
                        callback: function(value) {
                            return formatPrice(value);
                        }
                    }
                }
            }
        }
    });
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(Math.round(price));
}

