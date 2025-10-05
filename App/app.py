import collections

from detoxify import Detoxify
from flask import Flask, request, jsonify, render_template
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from textblob import TextBlob

app = Flask(__name__)

# Khởi tạo mô hình Detoxify cho phát hiện nội dung vi phạm
model = Detoxify('original')


# Hàm phân tích sentiment (cảm xúc)
# noinspection PyUnreachableCode
def analyze_sentiment(text):
    blob = TextBlob(text)
    sentiment = blob.sentiment.polarity  # -1 (tiêu cực) đến 1 (tích cực)
    if sentiment > 0.1:
        return "Tích cực"
    elif sentiment < -0.1:
        return "Tiêu cực"
    else:
        return "Trung lập"
    return f"Điểm: {sentiment}"


# Hàm phân tích xu hướng (trích xuất từ khóa phổ biến - giả lập xu hướng)
def analyze_trends(text):
    stop_words = set(stopwords.words('english'))  # Giả sử tiếng Anh; mở rộng cho tiếng Việt nếu cần
    words = word_tokenize(text.lower())
    filtered_words = [word for word in words if word.isalnum() and word not in stop_words]
    common_words = collections.Counter(filtered_words).most_common(5)  # Top 5 từ khóa
    return [word for word, count in common_words]


# Hàm phát hiện nội dung vi phạm (toxic) và giả mạo (dựa từ khóa đơn giản)
def detect_violation_fake(text):
    # Phát hiện vi phạm (toxic content)
    results = model.predict(text)
    toxicity_score = results['toxicity']
    is_violating = toxicity_score > 0.5  # Ngưỡng tùy chỉnh

    # Phát hiện giả mạo (fake news) - đơn giản: kiểm tra từ khóa phổ biến trong fake news
    fake_keywords = ['fake', 'hoax', 'rumor', 'unverified', 'conspiracy']  # Mở rộng danh sách
    is_fake = any(keyword in text.lower() for keyword in fake_keywords)

    return {
        "is_violating": is_violating,
        "toxicity_score": toxicity_score,
        "is_fake": is_fake,
        "reason": "Nội dung có yếu tố toxic" if is_violating else "Nội dung an toàn"
    }


# Route cho frontend
@app.route('/')
def index():
    return render_template('index.html')


# API endpoint cho phân tích xu hướng và sentiment
@app.route('/api/analyze_trend_sentiment', methods=['POST'])
def analyze_trend_sentiment():
    data = request.json
    text = data.get('text', '')
    if not text:
        return jsonify({'error': 'No text provided'}), 400

    sentiment = analyze_sentiment(text)
    trends = analyze_trends(text)

    return jsonify({
        'sentiment': sentiment,
        'trends': trends,
        'input_text': text
    })


# API endpoint cho phát hiện nội dung giả/vi phạm
@app.route('/api/detect_violation_fake', methods=['POST'])
def detect_violation_fake():
    data = request.json
    text = data.get('text', '')
    if not text:
        return jsonify({'error': 'No text provided'}), 400

    detection = detect_violation_fake(text)

    return jsonify({
        'detection': detection,
        'input_text': text
    })


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)