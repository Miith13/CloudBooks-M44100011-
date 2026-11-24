# Docker Networking — Lab 2.2 Notes

## Network Setup
docker network create cloudbooks-net

## Running Services
docker run -d -p 3000:80 --name menu --network cloudbooks-net cloudbooks-menu:v1.0
docker run -d          --name redis --network cloudbooks-net redis:alpine

## Key Commands
docker network ls                        # list all networks
docker network inspect cloudbooks-net     # see connected containers
docker exec <name> ping <other-name>    # test connectivity
