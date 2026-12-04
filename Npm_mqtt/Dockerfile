# mqtt/Dockerfile
FROM eclipse-mosquitto:2
WORKDIR /mosquitto

# Copy config and password file
COPY mosquitto.conf /mosquitto/config/mosquitto.conf
COPY password.txt /mosquitto/config/password.txt

EXPOSE 1883
CMD ["mosquitto", "-c", "/mosquitto/config/mosquitto.conf"]

