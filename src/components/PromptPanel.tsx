import { useState, useRef, useEffect } from 'react';
import { useProjectStore } from '../store';
import { processPrompt } from '../ollama';

export function PromptPanel() {
  const { messages, ollamaStatus } = useProjectStore();
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isProcessing || !ollamaStatus.connected) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setIsProcessing(true);

    // Add user message
    useProjectStore.getState().addMessage({
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    });

    // Add "thinking" message
    const thinkingId = `msg-${Date.now()}-thinking`;
    useProjectStore.getState().addMessage({
      id: thinkingId,
      role: 'assistant',
      content: '⏳ Thinking...',
      timestamp: Date.now(),
    });

    // Process with Ollama
    try {
      await processPrompt(userMessage);
      // Remove thinking message on success
      useProjectStore.setState(state => ({
        messages: state.messages.filter(m => m.id !== thinkingId)
      }));
    } catch (error) {
      console.error('Error processing prompt:', error);
      // Replace thinking message with error
      useProjectStore.setState(state => ({
        messages: state.messages.map(m => 
          m.id === thinkingId 
            ? { 
                ...m, 
                content: `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }
            : m
        )
      }));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="prompt-panel">
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            Start by describing the music you want to create...
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div>{msg.content}</div>
              {msg.humanNotes && (
                <div className="human-notes">✨ {msg.humanNotes}</div>
              )}
              <div className="message-timestamp">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <textarea
          className="prompt-input"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            ollamaStatus.connected 
              ? "Describe the music you want... (Enter to send, Shift+Enter for new line)"
              : "Connect to Ollama first..."
          }
          disabled={!ollamaStatus.connected || isProcessing}
        />
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!inputValue.trim() || isProcessing || !ollamaStatus.connected}
        >
          {isProcessing ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
