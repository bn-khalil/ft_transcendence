'use strict';
const usernamePage = document.querySelector('#username-page');
const chatPage = document.querySelector('#chat-page');
const usernameForm = document.querySelector('#usernameForm');
const messageForm = document.querySelector('#messageForm');
const messageInput = document.querySelector('#message');
const connectingElement = document.querySelector('.connecting');
const chatArea = document.querySelector('#chat-messages');
const logout = document.querySelector('#logout');

let stompClient = null;
let nickname = null;
let fullname = null;
let selectedUser = null;

function connect(event)
{
    nickname = document.querySelector('#nickname').value.trim();
    fullname = document.querySelector('#fullname').value.trim();
    if (nickname && fullname)
    {
        usernamePage.classList.add('hidden');
        chatPage.classList.remove('hidden');

        const socket = new SockJS('/ws');
        stompClient = Stomp.over(socket);

        stompClient.connect({}, onConnected, onError);
    }

    event.preventDefault();
}

function onConnected()
{
    stompClient.subscribe(`/user/${nickname}/queue/messages`, onMessageReceived);
    stompClient.subscribe(`/topic/public`, onMessageReceived);

    stompClient.send('/app/user.addUser',
        {},
        JSON.stringify({nickName: nickname, fullName: fullname, status: 'ONLINE'})
        );
    document.querySelector('#connected-user-fullname').textContent = fullname;
    findAndDisplayConnectedUsers().then();
}

async function findAndDisplayConnectedUsers()
{
    const connectedUserResponse = await fetch('/users');
    let connectedUsers = await connectedUserResponse.json();

    connectedUsers = connectedUsers.filter(user => user.nickName !== nickname);
    const connectedUsersList = document.getElementById('connectedUsers');
    connectedUsersList.innerHTML = '';

    connectedUsers.forEach(user => {
       appendUserElement(user, connectedUsersList);
       if (connectedUsers.indexOf(user) < connectedUsers.length - 1){
           const separator = document.createElement('li');
           separator.classList.add('separator');
           connectedUsersList.appendChild(separator);

       }
    });
}
function appendUserElement(user, connectedUsersList)
{
    const listitem = document.createElement('li');
    listitem.classList.add('user-item');
    listitem.id = user.nickName;

    const userImage = document.createElement('img');
    userImage.src = '../img/user_icon.png';
    userImage.alt = user.fullName;

    const usernameSpan = document.createElement('span');
    usernameSpan.textContent = user.fullName;

    const receviedMsgs = document.createElement('span');
    receviedMsgs.textContent = '0';
    receviedMsgs.classList.add('nbr-msg', 'hidden');

    listitem.appendChild(userImage);
    listitem.appendChild(usernameSpan);
    listitem.appendChild(receviedMsgs);

    listitem.addEventListener('click', userItemClick);
    connectedUsersList.appendChild(listitem);
}

function userItemClick(event)
{
    document.querySelectorAll('.user-item')
            .forEach(item => {
                item.classList.remove('active');
            });
    messageForm.classList.remove('hidden');

    const clickedUser = event.currentTarget;
    clickedUser.classList.add('active');
    selectedUser = clickedUser.getAttribute('id');

    fetchAndDisplayUserChat().then();

    const nbrMsgs = clickedUser.querySelector('.nbr-msg')
    nbrMsgs.classList.add('hidden');
}


async function fetchAndDisplayUserChat()
{
    const userChatresponse = await fetch(`/messages/${nickname}/${selectedUser}`);
    const userChat = await userChatresponse.json();
    chatArea.innerHTML = '';

    userChat.forEach(chat => {
        displayMessage(chat.senderId, chat.content);
    });

    chatArea.scrollTop = chatArea.scrollHeight;
}

function displayMessage(sender, content)
{
    const msgContainner = document.createElement('div');
    msgContainner.classList.add('message');
    if(sender === nickname)
    {
        msgContainner.classList.add('sender');
    }
    else{
        msgContainner.classList.add('receiver');
    }
    const message = document.createElement('p');
    message.textContent = content;
    msgContainner.appendChild(message);
    chatArea.appendChild(msgContainner);

}

function sendMessage(event){
    const messageContent = messageInput.value.trim();
    if (messageContent && stompClient)
    {
        const chatMsg = {
            senderId: nickname,
            reciverId: selectedUser,
            content: messageContent,
            timestamp: new Date()

        };
        stompClient.send('/app/chat', {},
            JSON.stringify(chatMsg));
        displayMessage(nickname, messageContent);
    }
    chatArea.scrollTop = chatArea.scrollHeight;
    event.preventDefault();
}
function onError()
{

}

async function onMessageReceived(payload)
{
    await findAndDisplayConnectedUsers();
    const message = JSON.parse(payload.body);
    if (selectedUser && selectedUser == message.senderId){
        displayMessage(message.senderId, message.content);
        chatArea.scrollTop = chatArea.scrollHeight;
    }
    if (selectedUser){
        document.querySelector(`#${selectedUser}`).classList.add('active');
    }else{
        messageForm.classList.add('hidden');
    }

    const notifiedUser = document.querySelector(`#${message.senderId}`);
    if (notifiedUser && !notifiedUser.classList.contains('active')){
        const nbrMsg = notifiedUser.querySelector('.nbr-msg');
        nbrMsg.classList.remove('hidden');
        nbrMsg.textContent = '';
    }
}
function onLogout()
{
    stompClient.send('/app/user.disconnectUser',
        {},
        JSON.stringify({nickName: nickname, fullName: fullname, status: 'OFFLINE'})
    );
    window.location.reload();
}
usernameForm.addEventListener('submit', connect, true);
messageForm.addEventListener('submit', sendMessage, true);
logout.addEventListener('click', onLogout, true);
window.onbeforeunload = () => onLogout();