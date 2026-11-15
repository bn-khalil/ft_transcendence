package com.ex.mschat.configuration;

import org.jspecify.annotations.Nullable;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.messaging.*;
import org.springframework.messaging.simp.stomp.*;
import org.springframework.messaging.support.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import java.util.Map;

@Component 
public class ChatAuthInterceptor implements ChannelInterceptor {

    private final RestClient gateway;
    
    public ChatAuthInterceptor() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(5000);
        gateway = RestClient.builder().baseUrl("http://ms-gateway:3000").requestFactory(factory).build();
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
       try {
            var header = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
            var command = header.getCommand();
            if (command == null || command == StompCommand.DISCONNECT) {
                return message;
            }
            if (command == StompCommand.CONNECT || command == StompCommand.STOMP) {
                String token = header.getFirstNativeHeader("Authorization");
                if (token == null || !token.startsWith("Bearer "))
                    throw new IllegalArgumentException();

                Map<?, ?> account = gateway.get().uri("/auth/profile")
                    .header("Authorization", token)
                    .retrieve()
                    .body(Map.class);
                if (account == null)
                    throw new IllegalArgumentException("Account not found");
                String profilePath = switch (String.valueOf(account.get("role"))){
                    case "USER" -> "/users/profile";
                    case "COMPANY" -> "/company/profile";
                    default -> throw new IllegalArgumentException("Unsupported role");
                };
                Map<?, ?> profile = gateway.get().uri(profilePath)
                    .header("Authorization", token).retrieve().body(Map.class);
                if (profile == null || !(profile.get("id") instanceof String id) || id.isBlank())
                    throw new IllegalArgumentException();
                header.setUser(()-> id);

            }else{
                var user = header.getUser();
                if(user == null)
                    throw new IllegalArgumentException();
                boolean allowed = switch(command){
                    case SEND -> "/app/chat".equals(header.getDestination()) || "/app/chat.delivered".equals(header.getDestination());
                    case SUBSCRIBE -> (("/topic/messages." + user.getName()).equals(header.getDestination()))
                                    || "/user/queue/notifications".equals(header.getDestination());
                    case UNSUBSCRIBE -> true;
                    default -> false;
                };
                if (!allowed)
                    throw new IllegalArgumentException();
            }
            return message;
        }
        catch (RuntimeException e) {
            throw new MessageDeliveryException("Chat operation unauthorized or unavailable");
        }
    }

   

    
}
