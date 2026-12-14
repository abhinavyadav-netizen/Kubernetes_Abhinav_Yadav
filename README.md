# Kubernetes Assignment – Full-Stack App on Minikube

**Name:** Abhinav Yadav

A Flask backend and an Express frontend, each containerized with Docker and deployed to a local Kubernetes cluster created with Minikube.

```
Browser ──> express-frontend Service (NodePort 30080) ──> Express pods (port 3000)
                                                              │  BACKEND_URL=http://flask-backend:5000
                                                              ▼
            flask-backend Service (ClusterIP 5000) ──────> Flask pods (port 5000) ──> MongoDB Atlas
```

## Project structure

```
Kubernetes_Abhinav_Yadav/
├── backend/                     # Flask API
│   ├── app.py                   # GET /api, POST /submit
│   ├── data.json                # data returned by /api
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example             # template for the Kubernetes Secret
├── frontend/                    # Express app
│   ├── server.js                # form page, posts to the backend
│   ├── package.json
│   └── Dockerfile
└── k8s/
    ├── backend-deployment.yaml  # 2 replicas, env from Secret "mongo-secret"
    ├── backend-service.yaml     # ClusterIP, port 5000
    ├── frontend-deployment.yaml # 2 replicas, BACKEND_URL=http://flask-backend:5000
    └── frontend-service.yaml    # NodePort 30080
```

## Backend (Flask)

| Route | Method | What it does |
|-------|--------|--------------|
| `/` | GET | health check (`{"service": "flask-backend", "status": "running"}`) |
| `/api` | GET | returns the JSON list from `data.json` |
| `/submit` | POST | form fields `name`, `email` → saved in MongoDB Atlas (`flask_assignment.submissions`) |

## Frontend (Express)

Serves the form on port 3000. On submit it posts the data to `${BACKEND_URL}/submit` and shows
**"Data submitted successfully"** or the error message on the same page.

## How to run

Requirements: Docker, kubectl, minikube.

```bash
# 1. Start the cluster
minikube start --driver=docker

# 2. Build the images inside minikube
minikube image build -t flask-backend:1.0 ./backend
minikube image build -t express-frontend:1.0 ./frontend

# 3. Create the Secret with the MongoDB Atlas connection string
cp backend/.env.example backend/.env      # then put the real MONGO_URI in it
kubectl create secret generic mongo-secret --from-env-file=backend/.env

# 4. Deploy
kubectl apply -f k8s/
kubectl get pods,svc,deployments -o wide

# 5. Open the frontend
minikube service express-frontend --url
```

`backend/.env` contains the database password, so it is not committed (see `.gitignore`).

## Useful commands

```bash
kubectl describe deployment flask-backend
kubectl logs -l app=flask-backend --prefix
kubectl exec deploy/express-frontend -- wget -qO- http://flask-backend:5000/api
kubectl port-forward service/flask-backend 8081:5000      # backend /api at http://localhost:8081/api
kubectl scale deployment flask-backend --replicas=0       # test the error case
```

## Clean up

```bash
kubectl delete -f k8s/
kubectl delete secret mongo-secret
minikube stop
```
