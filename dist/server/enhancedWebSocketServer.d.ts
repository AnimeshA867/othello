import http from "http";
declare class EnhancedOthelloWebSocketServer {
    private wss;
    private playerConnections;
    constructor(serverOrPort?: http.Server | number);
    private handleMessage;
    private cleanupExistingPlayer;
    private createRoom;
    private joinRoom;
    private joinRandom;
    private makeMove;
    private restartGame;
    private getRoomInfo;
    private resignGame;
    private offerDraw;
    private acceptDraw;
    private declineDraw;
    private offerRematch;
    private acceptRematch;
    private declineRematch;
    private handleChatMessage;
    private handleDisconnect;
    private sendMessage;
    private sendError;
    private broadcastToRoom;
}
export default EnhancedOthelloWebSocketServer;
