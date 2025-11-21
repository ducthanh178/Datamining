// Load products and regions on page load
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadRegions();
    
    // Set current year and month as default
    const now = new Date();
    document.getElementById('year').value = now.getFullYear();
    document.getElementById('month').value = now.getMonth() + 1;
});

// Load products from API
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();
        const select = document.getElementById('product');
        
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

// Load regions from API
async function loadRegions() {
    try {
        const response = await fetch('/api/regions');
        const data = await response.json();
        const select = document.getElementById('region');
        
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
document.getElementById('predictForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const product = document.getElementById('product').value;
    const region = document.getElementById('region').value;
    const year = parseInt(document.getElementById('year').value);
    const month = parseInt(document.getElementById('month').value);
    
    // Hide previous results
    document.getElementById('result').style.display = 'none';
    document.getElementById('error').style.display = 'none';
    
    // Show loading
    const form = document.getElementById('predictForm');
    const originalButton = form.querySelector('button[type="submit"]');
    originalButton.disabled = true;
    originalButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang xử lý...';
    
    try {
        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ product, region, year, month })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Display results
            document.getElementById('result-product').textContent = data.product;
            document.getElementById('result-region').textContent = data.region;
            document.getElementById('result-time').textContent = `Tháng ${data.month}/${data.year}`;
            document.getElementById('result-price').textContent = formatPrice(data.predicted_price);
            
            // Show historical comparison if available
            if (data.historical_avg) {
                document.getElementById('historical-avg').textContent = formatPrice(data.historical_avg);
                const diff = data.predicted_price - data.historical_avg;
                const diffPercent = ((diff / data.historical_avg) * 100).toFixed(1);
                
                let comparisonText = '';
                if (diff > 0) {
                    comparisonText = `<span class="text-danger">Tăng ${formatPrice(Math.abs(diff))} (${diffPercent}%)</span>`;
                } else if (diff < 0) {
                    comparisonText = `<span class="text-success">Giảm ${formatPrice(Math.abs(diff))} (${Math.abs(diffPercent)}%)</span>`;
                } else {
                    comparisonText = '<span class="text-info">Không thay đổi</span>';
                }
                
                document.getElementById('comparison-text').innerHTML = comparisonText;
                document.getElementById('historical-comparison').style.display = 'block';
            } else {
                document.getElementById('historical-comparison').style.display = 'none';
            }
            
            document.getElementById('result').style.display = 'block';
        } else {
            // Show error
            document.getElementById('error-message').textContent = data.error || 'Có lỗi xảy ra';
            document.getElementById('error').style.display = 'block';
        }
    } catch (error) {
        document.getElementById('error-message').textContent = 'Lỗi kết nối: ' + error.message;
        document.getElementById('error').style.display = 'block';
    } finally {
        originalButton.disabled = false;
        originalButton.innerHTML = '<i class="fas fa-search"></i> Dự Đoán Giá';
    }
});

// Format price with thousand separators
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(Math.round(price));
}

