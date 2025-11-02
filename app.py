from flask import Flask, render_template, request, send_file
from werkzeug.utils import secure_filename
from PyPDF2 import PdfMerger
import os
import io

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'uploads'
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/merge', methods=['POST'])
def merge():
    files = request.files.getlist('pdfs[]')
    order = request.form.getlist('order[]')
    output_name = request.form.get('output_name', 'merged.pdf')

    ordered_files = [files[int(i)] for i in order]

    merger = PdfMerger()
    for file in ordered_files:
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        merger.append(filepath)

    merged_pdf = io.BytesIO()
    merger.write(merged_pdf)
    merger.close()
    merged_pdf.seek(0)

    return send_file(merged_pdf, as_attachment=True, download_name=output_name)

if __name__ == '__main__':
    app.run(debug=True)
