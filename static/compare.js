let compareChart = null;

// Load products and regions on page load
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadRegions();
});

// Load products
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();
        const select = document.getElementById('compare-products');
        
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
        const select = document.getElementById('compare-regions');
        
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
document.getElementById('compareForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const products = Array.from(document.getElementById('compare-products').selectedOptions)
        .map(option => option.value);
    const regions = Array.from(document.getElementById('compare-regions').selectedOptions)
        .map(option => option.value);
    const year = document.getElementById('compare-year').value ? 
        parseInt(document.getElementById('compare-year').value) : null;
    
    if (products.length === 0 && regions.length === 0) {
        alert('Vui lòng chọn ít nhất một sản phẩm hoặc vùng để so sánh');
        return;
    }
    
    const button = document.querySelector('#compareForm button[type="submit"]');
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang so sánh...';
    
    try {
        const response = await fetch('/api/compare', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ products, regions, year })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayComparison(data.data);
            document.getElementById('compare-results').style.display = 'block';
        } else {
            alert('Lỗi: ' + data.error);
        }
    } catch (error) {
        alert('Lỗi kết nối: ' + error.message);
    } finally {
        button.disabled = false;
        button.innerHTML = '<i class="fas fa-chart-bar"></i> So Sánh';
    }
});

// Display comparison data
function displayComparison(data) {
    if (data.length === 0) {
        document.getElementById('compare-results').style.display = 'none';
        return;
    }
    
    // Determine comparison type
    const hasName = data[0].hasOwnProperty('name');
    const hasRegion = data[0].hasOwnProperty('region');
    
    // Update table header
    const thead = document.getElementById('compare-table-head');
    thead.innerHTML = '';
    const headerRow = document.createElement('tr');
    
    if (hasName && hasRegion) {
        headerRow.innerHTML = `
            <th>Sản Phẩm</th>
            <th>Vùng</th>
            <th>Giá TB</th>
            <th>Giá Min</th>
            <th>Giá Max</th>
            <th>Số Lượng</th>
        `;
    } else if (hasName) {
        headerRow.innerHTML = `
            <th>Sản Phẩm</th>
            <th>Giá TB</th>
            <th>Giá Min</th>
            <th>Giá Max</th>
            <th>Số Lượng</th>
        `;
    } else {
        headerRow.innerHTML = `
            <th>Vùng</th>
            <th>Giá TB</th>
            <th>Giá Min</th>
            <th>Giá Max</th>
            <th>Số Lượng</th>
        `;
    }
    thead.appendChild(headerRow);
    
    // Update table body
    const tbody = document.getElementById('compare-table-body');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const row = document.createElement('tr');
        let html = '';
        
        if (hasName && hasRegion) {
            html = `
                <td>${item.name}</td>
                <td>${item.region}</td>
                <td>${formatPrice(item.avg_price)}</td>
                <td>${formatPrice(item.min_price)}</td>
                <td>${formatPrice(item.max_price)}</td>
                <td>${item.count}</td>
            `;
        } else if (hasName) {
            html = `
                <td>${item.name}</td>
                <td>${formatPrice(item.avg_price)}</td>
                <td>${formatPrice(item.min_price)}</td>
                <td>${formatPrice(item.max_price)}</td>
                <td>${item.count}</td>
            `;
        } else {
            html = `
                <td>${item.region}</td>
                <td>${formatPrice(item.avg_price)}</td>
                <td>${formatPrice(item.min_price)}</td>
                <td>${formatPrice(item.max_price)}</td>
                <td>${item.count}</td>
            `;
        }
        
        row.innerHTML = html;
        tbody.appendChild(row);
    });
    
    // Update chart
    updateCompareChart(data, hasName, hasRegion);
}

// Update comparison chart
function updateCompareChart(data, hasName, hasRegion) {
    const ctx = document.getElementById('compareChart').getContext('2d');
    
    let labels, datasets;
    
    if (hasName && hasRegion) {
        // Compare both products and regions
        labels = data.map(item => `${item.name} - ${item.region}`);
        datasets = [{
            label: 'Giá Trung Bình (VNĐ/kg)',
            data: data.map(item => item.avg_price),
            backgroundColor: 'rgba(40, 167, 69, 0.6)',
            borderColor: '#28a745',
            borderWidth: 2
        }];
    } else if (hasName) {
        // Compare products
        labels = data.map(item => item.name);
        datasets = [{
            label: 'Giá Trung Bình (VNĐ/kg)',
            data: data.map(item => item.avg_price),
            backgroundColor: 'rgba(40, 167, 69, 0.6)',
            borderColor: '#28a745',
            borderWidth: 2
        }];
    } else {
        // Compare regions
        labels = data.map(item => item.region);
        datasets = [{
            label: 'Giá Trung Bình (VNĐ/kg)',
            data: data.map(item => item.avg_price),
            backgroundColor: 'rgba(40, 167, 69, 0.6)',
            borderColor: '#28a745',
            borderWidth: 2
        }];
    }
    
    if (compareChart) {
        compareChart.destroy();
    }
    
    compareChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'So Sánh Giá'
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

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(Math.round(price));
}

