//@ts-nocheck
import { createContext, useContext, useEffect, useState} from "react";
import { Outlet } from "react-router";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import useUserStore from "../Pages/AuthPages/userStore";
import { ENDPOINTS, STOMP_DESTINATIONS } from "../constants/chatConstants";
import { axiosClient } from "../network/apiClient";

const ChatContext = createContext(null);

export const useChat = ()=> useContext(ChatContext);

export default function ChatProvider(){
    const profileId = useUserStore((state)=> state.user.id);
    const [chat, setChat] = useState({
        client: null,
        socketConnected: false,
    });

    useEffect(()=>{
        setChat({client: null, socketConnected: false});
        if (!profileId || !localStorage.getItem("token"))
            return ;
        let active = true;
        const update = (connected)=>{
            if (active)
                setChat({client: socket, socketConnected: connected})
        }
        const socket = new Client({
            webSocketFactory: () => new SockJS(ENDPOINTS.websocket),
            reconnectDelay: 5000,
            beforeConnect: async ()=>{
                const token = localStorage.getItem("token");
                if (!token){
                    await socket.deactivate();
                    return ;
                }
                socket.connectHeaders = {"Authorization": `Bearer ${token}`};
            },
            onConnect: () => {
                if (!active)
                    return ;
                socket.subscribe(STOMP_DESTINATIONS.receiveMessages(profileId), (frame) => {
                    try{
                        const message = JSON.parse(frame.body);
                        if (!message.type && message.id && message.reciverId === String(profileId) && !message.delivered)
                        {
                            socket.publish({
                                destination:"/app/chat.delivered", 
                                body: JSON.stringify({messageId: message.id})
                            });

                        }
                    }catch(error){
                        console.error("Invalid chat event:", error);
                    }
                });
                axiosClient.get("chat/pending")
                    .then(({data}) => {
                        if (!active || !socket.connected)
                            return;
                        data.forEach(message => {
                            socket.publish({
                                destination:"/app/chat.delivered", 
                                body: JSON.stringify({messageId: message.id})
                            });
                        });
                    }
                    )
                    .catch((error) => {
                        console.error("Could not recover pending messages:", error);
                    }
                );
                update(true);
            },
            onWebSocketClose: () => update(false),
            onStompError: ()=> {
                update(false);
                socket.deactivate();
            },
        });
        socket.activate();
        return ()=> {
            active = false;
            socket.deactivate();
        }
    }, [profileId]);

    return (
        <ChatContext.Provider value={chat}>
            <Outlet/>
        </ChatContext.Provider>
    )
}