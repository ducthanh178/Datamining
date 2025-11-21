# Hướng Dẫn Chi Tiết - Tạo Virtual Environment và Chạy Website

## Bước 1: Kiểm tra Python đã cài đặt chưa

Mở PowerShell hoặc Command Prompt và chạy:
```bash
python --version
```

Nếu hiển thị version (ví dụ: Python 3.10.x) thì đã có Python. Nếu không, cần cài Python từ python.org

---

## Bước 2: Tạo Virtual Environment

### Cách 1: Dùng PowerShell (Khuyến nghị)

1. Mở PowerShell trong thư mục project:
   - Nhấn `Shift + Right Click` trong thư mục `Project_datamining`
   - Chọn "Open PowerShell window here"

2. Tạo virtual environment:
```powershell
python -m venv venv
```

3. Kích hoạt virtual environment:
```powershell
.\venv\Scripts\Activate.ps1
```

**Lưu ý:** Nếu gặp lỗi "execution of scripts is disabled", chạy lệnh này trước:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Cách 2: Dùng Command Prompt (CMD)

1. Mở Command Prompt trong thư mục project

2. Tạo virtual environment:
```cmd
python -m venv venv
```

3. Kích hoạt virtual environment:
```cmd
venv\Scripts\activate.bat
```

**Dấu hiệu đã kích hoạt thành công:** 
- Đầu dòng command sẽ có `(venv)` như này:
```
(venv) C:\Users\ASUS\Desktop\Project_datamining>
```

---

## Bước 3: Cài đặt Dependencies

Sau khi kích hoạt venv (thấy `(venv)` ở đầu dòng), chạy:

```bash
pip install -r requirements.txt
```

Chờ quá trình cài đặt hoàn tất (có thể mất vài phút).

**Kiểm tra đã cài đúng chưa:**
```bash
pip list
```

Bạn sẽ thấy các package: Flask, pandas, numpy, lightgbm, scikit-learn, joblib, openpyxl

---

## Bước 4: Train Model

Chạy script để train và export model:

```bash
python train_model.py
```

**Quá trình này sẽ:**
- Load dữ liệu từ `merged_dataset.xlsx`
- Clean và prepare data
- Train LightGBM model
- Hiển thị kết quả (MAE, RMSE, R²)
- Lưu model vào `model/lgb_model.pkl`
- Lưu mappings vào `model/mappings.pkl`
- Lưu cleaned data vào `data/cleaned_data.csv`

**Thời gian:** Có thể mất 1-3 phút tùy máy

**Kết quả mong đợi:**
```
=== LightGBM Results ===
MAE: 3248.47
RMSE: 5134.90
R²: 0.8344
...
✅ Model training completed successfully!
```

---

## Bước 5: Chạy Website

Sau khi train model xong, chạy Flask app:

```bash
python app.py
```

**Kết quả mong đợi:**
```
Loading model and mappings...
✓ Model loaded successfully
✓ Historical data loaded
 * Running on http://127.0.0.1:5000
 * Running on http://0.0.0.0:5000
```

---

## Bước 6: Mở Website

1. Mở trình duyệt (Chrome, Edge, Firefox...)
2. Truy cập: `http://localhost:5000` hoặc `http://127.0.0.1:5000`

Bạn sẽ thấy giao diện website với form dự đoán giá!

---

## Các Lệnh Tổng Hợp (Copy & Paste)

### Lần đầu tiên setup:

```powershell
# 1. Tạo venv
python -m venv venv

# 2. Kích hoạt venv
.\venv\Scripts\Activate.ps1

# 3. Cài dependencies
pip install -r requirements.txt

# 4. Train model
python train_model.py

# 5. Chạy website
python app.py
```

### Các lần sau (chỉ cần):

```powershell
# 1. Kích hoạt venv
.\venv\Scripts\Activate.ps1

# 2. Chạy website
python app.py
```

---

## Troubleshooting (Xử lý lỗi)

### Lỗi 1: "python is not recognized"
**Giải pháp:** 
- Cài Python từ python.org
- Hoặc dùng `py` thay vì `python`:
```bash
py -m venv venv
py train_model.py
py app.py
```

### Lỗi 2: "ModuleNotFoundError: No module named 'pandas'"
**Giải pháp:** 
- Đảm bảo đã kích hoạt venv (thấy `(venv)` ở đầu dòng)
- Chạy lại: `pip install -r requirements.txt`

### Lỗi 3: "execution of scripts is disabled" (PowerShell)
**Giải pháp:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
Sau đó chạy lại: `.\venv\Scripts\Activate.ps1`

### Lỗi 4: "FileNotFoundError: merged_dataset.xlsx"
**Giải pháp:** 
- Đảm bảo file `merged_dataset.xlsx` có trong thư mục `Project_datamining`

### Lỗi 5: Port 5000 đã được sử dụng
**Giải pháp:** 
- Đóng ứng dụng khác đang dùng port 5000
- Hoặc đổi port trong `app.py` (dòng cuối):
```python
app.run(debug=True, host="0.0.0.0", port=5001)  # Đổi thành 5001
```

---

## Cấu Trúc Thư Mục Sau Khi Chạy

```
Project_datamining/
├── venv/                    # Virtual environment (đã tạo)
├── model/
│   ├── lgb_model.pkl       # Model đã train (sau khi chạy train_model.py)
│   └── mappings.pkl        # Mappings (sau khi chạy train_model.py)
├── data/
│   └── cleaned_data.csv    # Dữ liệu đã clean (sau khi chạy train_model.py)
├── app.py
├── train_model.py
├── requirements.txt
├── merged_dataset.xlsx
└── ...
```

---

## Tips

1. **Luôn kích hoạt venv trước khi chạy:** Đảm bảo thấy `(venv)` ở đầu dòng
2. **Nếu thay đổi code:** Chỉ cần refresh browser, Flask tự động reload
3. **Dừng server:** Nhấn `Ctrl + C` trong terminal
4. **Train lại model:** Chỉ cần chạy `python train_model.py` khi có dữ liệu mới

