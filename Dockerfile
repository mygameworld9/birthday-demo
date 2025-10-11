# 多阶段构建 - 智能生日侦探
FROM python:3.11-slim AS base

# 元数据
LABEL maintainer="mygameworld9" \
      description="Intelligent Birthday Detective - A smart birthday deduction tool"

# 设置工作目录
WORKDIR /app

# 复制源代码
COPY src/ ./src/
COPY package.json ./

# 创建非 root 用户
RUN groupadd -r appuser && useradd -r -g appuser appuser && \
    chown -R appuser:appuser /app

# 切换到非 root 用户
USER appuser

# 暴露端口
EXPOSE 8080

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8080')" || exit 1

# 启动命令
CMD ["python", "-m", "http.server", "8080", "--directory", "src"]

