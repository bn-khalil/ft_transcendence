//@ts-nocheck
import { createContext, useContext, useEffect, useState} from "react";
import { Outlet } from "react-router";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import useUserStore from "../Pages/AuthPages/userStore";
import { ENDPOINTS, STOMP_DESTINATIONS } from "../constants/chatConstants";
import { axiosClient } from "../network/apiClient";
import useCompanyStore from "../Pages/AuthPages/Companystore";

const ChatContext = createContext(null);

export const useChat = ()=> useContext(ChatContext);

export default function ChatProvider(){
    const user = useUserStore((state)=> state.user);
    const companyId = useCompanyStore((state) => state.company.id);
    const role = user.role;
    const profileId = role === "COMPANY" ? companyId : role === "USER" ? user.id : "";
    const [unreadState, setUnredState] = useState({
        activeUserId: null,
        users: {}
    });
    const [chat, setChat] = useState({
        client: null,
        socketConnected: false,
    });

    useEffect(()=>{
        setChat({client: null, socketConnected: false});
        setUnredState({activeUserId: null, users: {}});
        if (!profileId || !localStorage.getItem("token"))
            return ;
        function markUnread(message){
            if (message.type || !message.id || !message.senderId || String(message.reciverId) !== String(profileId))
                return ;
            const senderId = String(message.senderId);
            setUnredState(prev => {
                if(prev.activeUserId === senderId)
                    return prev;
                return {
                    ...prev,
                    users: {
                        ...prev.users,
                        [senderId]: true,
                    }
                }
            })
        }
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
                if(role === "COMPANY"){
                    update(true);
                    return ;
                }
                socket.subscribe(STOMP_DESTINATIONS.receiveMessages(profileId), (frame) => {
                    try{
                        const message = JSON.parse(frame.body);
                        markUnread(message);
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
                            markUnread(message);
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
    }, [profileId, role]);

    return (
        <ChatContext.Provider value={{...chat, unreadState, setUnredState, hasUnreadMessages: Object.values(unreadState.users).some(Boolean)}}>
            <Outlet/>
        </ChatContext.Provider>
    )
}