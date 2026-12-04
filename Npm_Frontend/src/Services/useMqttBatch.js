// hooks/useMqttBatch.js
import { useEffect, useState, useRef } from 'react';
import mqtt from 'mqtt';
import config from './config';

export function useMqttBatchFlex(userId) {
  const [data, setData] = useState([]);
  const clientRef = useRef(null);

  useEffect(() => {
    console.log("userId in useMqttBatchFlex:", userId);

    if (!userId) {
      // Optionally clear data when userId changes to undefined/null
      setData([]);
      return;
    }

    const topic = `npm/live/patch/${userId}`;
    const client = mqtt.connect(`ws://${config.MQTT_BROKER_HOST}:9001`, {
      username: config.MQTT_USERNAME,
      password: config.MQTT_PASSWORD,
      reconnectPeriod: 2000, // auto reconnect every 2s
    });

    clientRef.current = client;

    client.on('connect', () => {
      console.log(`✅ Connected to MQTT. Subscribed to topic: ${topic}`);
      client.subscribe(topic, (err) => {
        if (err) console.error('❌ Subscribe error:', err);
      });
    });

    client.on('message', (receivedTopic, message) => {
      if (receivedTopic !== topic) return;

      try {
        console.log("Raw MQTT message:", message.toString());
        const batch = JSON.parse(message.toString());

        if (Array.isArray(batch)) {
          const parsed = batch.map((d) => ({
            timestamp: d.timestamp,
            angle: d.angle,
            predicted_label: d.predicted_label,
          }));
          setData((prev) => [...prev, ...parsed].slice(-100)); // Keep last 100 entries
          
        }
      } catch (err) {
        console.error('❌ Error parsing payload:', err);
      }
    });

    return () => {
      console.log(`🔌 Disconnecting MQTT for topic: ${topic}`);
      client.end(true); // Force disconnect
      clientRef.current = null;
    };
  }, [userId]);

  return data;
}


export function useMqttBatchAcc(userId) {
  const [data, setData] = useState([]);
  const clientRef = useRef(null);
  console.log("userId in useMqttBatchAcc:", userId);


  useEffect(() => {
    if (!userId) {
      // Optionally clear data when userId changes to undefined/null
      setData([]);
      return;
    }

    const topic = `npm/live/specs/${userId}`;
    const client = mqtt.connect(`ws://${config.MQTT_BROKER_HOST}:9001`, {
      username: config.MQTT_USERNAME,
      password: config.MQTT_PASSWORD,
      reconnectPeriod: 2000, // auto reconnect every 2s
    });

    clientRef.current = client;

    client.on('connect', () => {
      console.log(`✅ Connected to MQTT. Subscribed to topic: ${topic}`);
      client.subscribe(topic, (err) => {
        if (err) console.error('❌ Subscribe error:', err);
      });
    });

    client.on('message', (receivedTopic, message) => {
      if (receivedTopic !== topic) return;

      try {
         console.log("Raw MQTT message:", message.toString());
        const batch = JSON.parse(message.toString());

        if (Array.isArray(batch)) {
          const parsed = batch.map((d) => ({
            timestamp: d.timestamp,
            Pitch: d.Pitch,
            predicted_label: d.predicted_label,
          }));
          setData((prev) => [...prev, ...parsed].slice(-100)); // Keep last 100 entries
        }
      } catch (err) {
        console.error('❌ Error parsing payload:', err);
      }
    });

    return () => {
      console.log(`🔌 Disconnecting MQTT for topic: ${topic}`);
      client.end(true); // Force disconnect
      clientRef.current = null;
    };
  }, [userId]);

  return data;
}
