import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Trash2 } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { t } from '../i18n/translations';
import { handleGlassPointerMove } from '../utils/usePointerGlass';

export const AiView: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const messages = useTaboStore((s) => s.aiMessages);
  const aiSettings = useTaboStore((s) => s.aiSettings);
  const addAiMessage = useTaboStore((s) => s.addAiMessage);
  const appendAiMessageContent = useTaboStore((s) => s.appendAiMessageContent);
  const clearAiMessages = useTaboStore((s) => s.clearAiMessages);
  const consumePendingAiPrompt = useTaboStore((s) => s.consumePendingAiPrompt);
  const setSettingsOpen = useTaboStore((s) => s.setSettingsOpen);

  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const dict = t(lang);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    addAiMessage({ role: 'user', content: trimmed });
    setInput('');
    setStreaming(true);

    const assistantId = addAiMessage({ role: 'assistant', content: '' });

    try {
      if (!aiSettings.apiKey) {
        const localReply =
          lang === 'fa'
            ? `پیام شما دریافت شد: «${trimmed}».\n\nبرای پاسخ زنده و استریم‌شده، کلید API خود را در بخش تنظیمات ← تبو AI وارد کنید (کلید شما فقط به صورت محلی در مرورگر ذخیره می‌شود).`
            : `Received: "${trimmed}".\n\nAdd your own API key in Settings → Tabo AI to enable live streaming responses (stored locally in your browser only).`;
        for (const ch of localReply.split(' ')) {
          appendAiMessageContent(assistantId, ch + ' ');
          await new Promise((r) => setTimeout(r, 18));
        }
        setStreaming(false);
        return;
      }

      if (aiSettings.provider === 'openai' || aiSettings.provider === 'custom') {
        const res = await fetch(aiSettings.baseUrl || 'https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${aiSettings.apiKey}`,
          },
          body: JSON.stringify({
            model: aiSettings.model || 'gpt-4o-mini',
            stream: true,
            messages: [
              ...messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
              { role: 'user', content: trimmed },
            ],
          }),
        });

        if (!res.ok || !res.body) {
          throw new Error(`HTTP ${res.status}`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            const clean = line.trim();
            if (!clean.startsWith('data:')) continue;
            const payload = clean.slice(5).trim();
            if (payload === '[DONE]') continue;
            try {
              const json = JSON.parse(payload);
              const delta = json.choices?.[0]?.delta?.content;
              if (delta) appendAiMessageContent(assistantId, delta);
            } catch {
              // Ignore partial SSE chunk
            }
          }
        }
      } else if (aiSettings.provider === 'gemini') {
        const model = aiSettings.model || 'gemini-2.0-flash';
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(aiSettings.apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: trimmed }] }],
            }),
          }
        );
        const json = await res.json();
        const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
        appendAiMessageContent(assistantId, reply);
      } else if (aiSettings.provider === 'anthropic') {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': aiSettings.apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: aiSettings.model || 'claude-3-5-sonnet-latest',
            max_tokens: 1024,
            messages: [{ role: 'user', content: trimmed }],
          }),
        });
        const json = await res.json();
        const reply = json?.content?.[0]?.text || 'No response';
        appendAiMessageContent(assistantId, reply);
      }
    } catch (err) {
      appendAiMessageContent(
        assistantId,
        lang === 'fa'
          ? `خطا در ارتباط با سرویس AI (${err instanceof Error ? err.message : 'network'}).`
          : `Failed to reach AI provider (${err instanceof Error ? err.message : 'network'}).`
      );
    } finally {
      setStreaming(false);
    }
  };

  useEffect(() => {
    const pending = consumePendingAiPrompt();
    if (pending) {
      sendMessage(pending);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      style={{
        width: 'min(820px, 100%)',
        margin: '20px auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        flex: 1,
        minHeight: '68vh',
      }}
    >
      <div
        className="glass"
        onPointerMove={handleGlassPointerMove}
        style={{
          padding: 20,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          maxHeight: '72vh',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
            <Sparkles size={18} color="var(--accent)" />
            <span>Tabo AI</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              style={{
                padding: '6px 12px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid var(--glass-border)',
                fontSize: 12,
              }}
            >
              API Key
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={clearAiMessages}
                title={dict.clearChat}
                aria-label={dict.clearChat}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.08)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingInlineEnd: 4 }}>
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', maxWidth: 440, color: 'var(--text-2)', fontSize: 14, lineHeight: 1.7 }}>
              {dict.aiWelcome}
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  padding: '10px 14px',
                  borderRadius: 18,
                  background: m.role === 'user' ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                  color: m.role === 'user' ? '#ffffff' : 'var(--text-1)',
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {m.content || '...'}
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          style={{ display: 'flex', gap: 10, alignItems: 'center' }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={dict.aiPlaceholder}
            style={{
              flex: 1,
              height: 46,
              padding: '0 16px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid var(--glass-border)',
              fontSize: 14,
              color: 'var(--text-1)',
            }}
          />
          <button
            type="submit"
            disabled={streaming}
            aria-label={dict.send}
            style={{
              width: 46,
              height: 46,
              borderRadius: 999,
              background: 'var(--accent)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Send size={17} />
          </button>
        </form>
      </div>
    </section>
  );
};

export default AiView;
