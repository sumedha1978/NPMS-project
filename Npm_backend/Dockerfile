FROM python:3.12-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential gcc libpq-dev pkg-config libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements.txt .

# Remove standalone keras before installing
RUN pip install --upgrade pip setuptools wheel \
    && pip uninstall -y keras \
    && pip install --no-cache-dir -r requirements.txt \
    && pip install --no-cache-dir tensorflow-model-optimization==0.8.0

# Copy app source
COPY . .

CMD ["python", "run.py"]

