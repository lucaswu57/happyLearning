#!/usr/bin/env bash
# 在 Google Cloud Shell 中一键创建并授权 Cloud Build 用户指定服务账号（最小权限原则）
# 用法：
#   chmod +x scripts/setup-cloudbuild-sa.sh
#   PROJECT_ID=你的项目ID REGION=asia-east1 ./scripts/setup-cloudbuild-sa.sh

set -euo pipefail

PROJECT_ID="${PROJECT_ID:-$(gcloud config get-value project 2>/dev/null || true)}"
REGION="${REGION:-asia-east1}"
AR_REPO="${AR_REPO:-happy-learning}"
SERVICE_NAME="${SERVICE_NAME:-little-discovery-garden}"
SA_NAME="${SA_NAME:-happy-learning-builder}"

if [[ -z "${PROJECT_ID}" || "${PROJECT_ID}" == "(unset)" ]]; then
  echo "错误：未检测到 PROJECT_ID，请执行：PROJECT_ID=你的项目ID ./scripts/setup-cloudbuild-sa.sh" >&2
  exit 1
fi

SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
PROJECT_NUMBER="$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')"
RUNTIME_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

echo "==> 1/5 启用所需 Google Cloud API（Project: ${PROJECT_ID}）"
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  logging.googleapis.com \
  iam.googleapis.com \
  --project="${PROJECT_ID}"

echo "==> 2/5 创建用户指定服务账号：${SA_EMAIL}"
if ! gcloud iam service-accounts describe "${SA_EMAIL}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud iam service-accounts create "${SA_NAME}" \
    --display-name="Happy Learning Cloud Build Deployer" \
    --project="${PROJECT_ID}"
else
  echo "服务账号已存在，跳过创建。"
fi

echo "==> 3/5 授予最小权限 IAM 角色"
# CLOUD_LOGGING_ONLY 写构建日志必需
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/logging.logWriter" \
  --quiet >/dev/null

# 推送 Docker 镜像到 Artifact Registry 必需
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/artifactregistry.writer" \
  --quiet >/dev/null

# 手动执行 gcloud builds submit 时读取暂存源码包必需（只读最小权限）
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/storage.objectViewer" \
  --quiet >/dev/null

# 部署到 Cloud Run 必需
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/run.developer" \
  --quiet >/dev/null

# 允许构建账号以 Cloud Run 运行时服务账号身份部署修订版本
gcloud iam service-accounts add-iam-policy-binding "${RUNTIME_SA}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/iam.serviceAccountUser" \
  --project="${PROJECT_ID}" \
  --quiet >/dev/null

echo "==> 4/5 确保 Artifact Registry 仓库存在：${REGION}/${AR_REPO}"
if ! gcloud artifacts repositories describe "${AR_REPO}" --location="${REGION}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud artifacts repositories create "${AR_REPO}" \
    --repository-format=docker \
    --location="${REGION}" \
    --description="Little Discovery Garden container images" \
    --project="${PROJECT_ID}"
else
  echo "Artifact Registry 仓库已存在，跳过创建。"
fi

echo "==> 5/5 初始化完成！"
cat <<EOF

下一步（二选一）：

1. 在 Cloud Build 控制台触发器中：
   - 配置文件选择：Cloud Build 配置文件（cloudbuild.yaml）
   - 服务账号选择：${SA_EMAIL}

2. 或直接在 Cloud Shell 仓库根目录手动提交一次构建并上线：
   gcloud builds submit --project="${PROJECT_ID}" \\
     --config=cloudbuild.yaml \\
     --service-account="projects/${PROJECT_ID}/serviceAccounts/${SA_EMAIL}" \\
     --substitutions=_REGION="${REGION}",_AR_REPO="${AR_REPO}",_SERVICE="${SERVICE_NAME}"

查看部署后的公网访问地址：
   gcloud run services describe "${SERVICE_NAME}" --region="${REGION}" --project="${PROJECT_ID}" --format='value(status.url)'
EOF
