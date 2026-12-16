Parts done
- [x] Part 1 - Basic Development Environment Setup
- [x] Part 2.1: Website localhost accessible Menu + First Docker Container 
- [x] Lab 2.2: Multi-Container Applications

## How to Run — CloudBooks Menu

### With Docker (Recommended)
```bash
cd ~/cloudbooks-app/frontend
docker build -t cloudbooks-menu:v1.0 .
docker run -d -p 3000:80 --name menu cloudbooks-menu:v1.0
# Access: http://localhost:3000/
```

### Stop the Container
```bash
docker stop menu
docker rm menu
```# CloudBooks-M44100011-
