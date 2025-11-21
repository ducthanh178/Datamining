# Website Dự Đoán Giá Nông Sản

Website demo sử dụng mô hình LightGBM để dự đoán giá nông sản dựa trên dữ liệu lịch sử.

## Chức Năng

1. **Dự Đoán Giá**: Dự đoán giá nông sản dựa trên sản phẩm, vùng, năm, tháng
2. **Tra Cứu Lịch Sử**: Tìm kiếm và xem giá lịch sử với biểu đồ
3. **So Sánh Giá**: So sánh giá giữa các sản phẩm hoặc vùng khác nhau

## Cài Đặt

### 1. Tạo Virtual Environment

```bash
python -m venv venv
```

### 2. Kích Hoạt Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Cài Đặt Dependencies

```bash
pip install -r requirements.txt
```

### 4. Train Model

Chạy script để train và export model:

```bash
python train_model.py
```

Script này sẽ:
- Load dữ liệu từ `merged_dataset.xlsx`
- Clean và prepare data
- Train LightGBM model
- Lưu model vào `model/lgb_model.pkl`
- Lưu mappings vào `model/mappings.pkl`
- Lưu cleaned data vào `data/cleaned_data.csv`

### 5. Chạy Website

```bash
python app.py
```

Website sẽ chạy tại: `http://localhost:5000`

## Cấu Trúc Project

```
Project_datamining/
├── app.py                 # Flask backend
├── train_model.py         # Script train model
├── requirements.txt       # Dependencies
├── merged_dataset.xlsx    # Dữ liệu gốc
├── model/
│   ├── lgb_model.pkl     # Model đã train
│   └── mappings.pkl       # Mappings name/region to codes
├── data/
│   └── cleaned_data.csv   # Dữ liệu đã clean
├── templates/
│   ├── index.html        # Trang chủ - Dự đoán
│   ├── history.html      # Trang tra cứu lịch sử
│   └── compare.html      # Trang so sánh giá
└── static/
    ├── style.css         # CSS
    ├── main.js           # JS cho trang chủ
    ├── history.js        # JS cho trang lịch sử
    └── compare.js        # JS cho trang so sánh
```

## Sử Dụng

### Dự Đoán Giá
1. Chọn sản phẩm từ dropdown
2. Chọn vùng/tỉnh
3. Chọn năm và tháng
4. Click "Dự Đoán Giá"
5. Xem kết quả dự đoán và so sánh với giá trung bình lịch sử

### Tra Cứu Lịch Sử
1. Chọn sản phẩm (hoặc để trống cho tất cả)
2. Chọn vùng (hoặc để trống cho tất cả)
3. Chọn khoảng thời gian
4. Click "Tìm Kiếm"
5. Xem bảng dữ liệu và biểu đồ

### So Sánh Giá
1. Chọn một hoặc nhiều sản phẩm (giữ Ctrl/Cmd để chọn nhiều)
2. Chọn một hoặc nhiều vùng (giữ Ctrl/Cmd để chọn nhiều)
3. Chọn năm (hoặc để trống cho tất cả năm)
4. Click "So Sánh"
5. Xem bảng và biểu đồ so sánh

## Model Information

- **Algorithm**: LightGBM Regressor
- **Features**: name_code, region_code, year, month
- **Performance**: R² = 0.8344, MAE = 3,248.47 VND

## Lưu Ý

- Model được train trên dữ liệu từ 2020-2025
- Dữ liệu đã được clean và loại bỏ outliers
- Model sử dụng categorical encoding cho sản phẩm và vùng

