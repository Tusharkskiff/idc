import { useEffect, useRef } from "react";

export function useRealtime(onMessage: (data: any) => void) {

    const callbackRef = useRef(onMessage);

    callbackRef.current = onMessage;

    useEffect(() => {

        const url =
            import.meta.env.VITE_WS_URL ??
            "ws://127.0.0.1:8000/ws/stream";

        console.log("Connecting to:", url);
        console.log("Realtime Hook Mounted");
        const ws = new WebSocket(url);

        ws.onopen = () => {

            console.log("✅ WebSocket Connected");

        };

        ws.onmessage = (event) => {

            try {

                const msg = JSON.parse(event.data);

                console.log("LIVE MESSAGE", msg);

                callbackRef.current(msg);

            }
            catch (err) {

                console.error(err);

            }

        };

        ws.onerror = (err) => {

            console.error("WebSocket Error", err);

        };

        ws.onclose = () => {

            console.log("WebSocket Closed");

        };

        return () => {

            ws.close();

        };

    }, []);

}