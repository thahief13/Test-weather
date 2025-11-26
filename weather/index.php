<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ứng dụng Thời tiết API</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <button id="theme-toggle" class="theme-toggle">
        Chế độ Sáng/Tối
    </button>
    
    <div class="weather-app">
        <h1>🌤️ Dự báo thời tiết</h1>
        
        <div class="search-box">
            <input type="text" id="city-input" placeholder="Nhập tên thành phố (ví dụ: Hanoi)">
            <button id="search-button">Tìm kiếm</button>
        </div>

        <div class="history-list" id="history-list">
            </div>

        <div class="weather-display" id="weather-display">
            <div class="state-message loading-state hidden" id="loading-state">
                Đang tải dữ liệu...
            </div>
            
            <div class="state-message error-state hidden" id="error-state">
                Không tìm thấy thành phố hoặc có lỗi xảy ra. Vui lòng thử lại.
            </div>

            <div class="weather-data hidden" id="weather-data">
                <h2 id="city-name"></h2>
                <div class="main-info">
                    <span id="temperature" class="temp"></span>
                    <span id="weather-description" class="description"></span>
                </div>
                <div class="details">
                    <p>Độ ẩm: <span id="humidity"></span></p>
                    <p>Tốc độ gió: <span id="wind-speed"></span></p>
                </div>
            </div>
        </div>
        
        <div class="forecast-section">
    <div class="forecast-controls">
        <label for="forecast-days">Số ngày dự báo:</label>
        <input type="number" id="forecast-days" value="5" min="1" max="5">
    </div>
    
    <h3>Dự báo ngày tới</h3>
    <div class="forecast-list" id="forecast-list">
        </div>
</div>

<style>
/* CSS đơn giản cho phần điều khiển dự báo */
.forecast-controls {
    margin-bottom: 15px;
    text-align: center;
}
#forecast-days {
    width: 60px;
    padding: 5px;
    margin-left: 10px;
    border-radius: 4px;
    border: 1px solid #ccc;
    text-align: center;
}
</style>

    <script src="js/app.js"></script>
</body>
</html>