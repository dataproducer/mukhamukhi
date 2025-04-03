if [ -z "$1" ]; then
  echo "Error: No commit ID provided."
  exit -1
fi

SHORT_COMMIT_ID=$1
echo "Using commit ID: $SHORT_COMMIT_ID"

# fail on any error
set -eu

# configure named profile for development
aws configure set aws_access_key_id $AWS_ACCESS_KEY_ID_DEV --profile "eos_dev"
aws configure set aws_secret_access_key $AWS_SECRET_ACCESS_KEY_DEV --profile "eos_dev"
aws configure set region $AWS_REGION --profile "eos_dev"

# verify that profile is configured
aws configure list --profile "eos_dev"

# login into dev ECR and pull image using provided tag
aws ecr get-login-password --region $AWS_REGION --profile eos_dev | docker login --username AWS --password-stdin 148761654372.dkr.ecr.us-east-1.amazonaws.com
docker pull 148761654372.dkr.ecr.us-east-1.amazonaws.com/$REPO:$SHORT_COMMIT_ID
docker tag 148761654372.dkr.ecr.us-east-1.amazonaws.com/$REPO:$SHORT_COMMIT_ID 724772061878.dkr.ecr.us-east-1.amazonaws.com/$REPO:$SHORT_COMMIT_ID

# configure named profile for production
aws configure set aws_access_key_id $AWS_ACCESS_KEY_ID_PROD --profile "eos_prod"
aws configure set aws_secret_access_key $AWS_SECRET_ACCESS_KEY_PROD --profile "eos_prod"
aws configure set region $AWS_REGION --profile "eos_prod"

# verify that profile is configured
aws configure list --profile "eos_prod"

# login into dev ECR and pull image using provided tag
aws ecr get-login-password --region $AWS_REGION --profile eos_prod | docker login --username AWS --password-stdin 724772061878.dkr.ecr.us-east-1.amazonaws.com
docker push 724772061878.dkr.ecr.us-east-1.amazonaws.com/$REPO:$SHORT_COMMIT_ID
