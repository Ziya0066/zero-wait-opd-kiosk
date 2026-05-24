import { useState } from 'react';
import { scanId, sendChat, savePatient } from './api/client';
import { stopSpeaking } from './utils/speech';
import IdScanStage from './components/IdScanStage';
import TriageChatStage from './components/TriageChatStage';
import SummaryStage from './components/SummaryStage';

const STAGES = {
  SCAN: 'scan',
  CHAT: 'chat',
  SUMMARY: 'summary',
};

export default function App() {
  const [stage, setStage] = useState(STAGES.SCAN);
  const [patient, setPatient] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [triageResult, setTriageResult] = useState(null);
  const [language, setLanguage] = useState('English');

  const [scanLoading, setScanLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [error, setError] = useState(null);

  const handleScan = async (file) => {
    setScanLoading(true);
    setError(null);
    try {
      const data = await scanId(file);
      setPatient(data);
      setChatHistory([]);
      setLanguage('English');
      setStage(STAGES.CHAT);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to scan ID. Please try again.');
    } finally {
      setScanLoading(false);
    }
  };

  const handleSendMessage = async (content) => {
    const updatedHistory = [...chatHistory, { role: 'user', content }];
    setChatHistory(updatedHistory);
    setChatSending(true);
    setError(null);

    try {
      const response = await sendChat(updatedHistory, language);

      if (response.status === 'complete') {
        setTriageResult({
          summary: response.summary,
          department: response.department,
          urgency: response.urgency || 'Medium',
          possible_conditions: response.possible_conditions || [],
        });
        setStage(STAGES.SUMMARY);

        try {
          await savePatient({
            ...patient,
            summary: response.summary,
            department: response.department,
            urgency: response.urgency,
            possible_conditions: response.possible_conditions,
            language,
            chatHistory: updatedHistory,
          });
        } catch (saveErr) {
          console.warn('Could not save to database:', saveErr);
        }
      } else {
        const reply = response.message || response.content || 'Could you tell me more?';
        setChatHistory([...updatedHistory, { role: 'assistant', content: reply }]);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Chat failed. Please try again.');
      setChatHistory(chatHistory);
    } finally {
      setChatSending(false);
    }
  };

  const handleRestart = () => {
    stopSpeaking();
    setStage(STAGES.SCAN);
    setPatient(null);
    setChatHistory([]);
    setTriageResult(null);
    setLanguage('English');
    setError(null);
  };

  if (stage === STAGES.SCAN) {
    return (
      <IdScanStage onScanComplete={handleScan} loading={scanLoading} error={error} />
    );
  }

  if (stage === STAGES.CHAT && patient) {
    return (
      <TriageChatStage
        patient={patient}
        chatHistory={chatHistory}
        language={language}
        onLanguageChange={setLanguage}
        onSendMessage={handleSendMessage}
        sending={chatSending}
        error={error}
      />
    );
  }

  if (stage === STAGES.SUMMARY && patient && triageResult) {
    return (
      <SummaryStage
        patient={patient}
        triageResult={triageResult}
        onRestart={handleRestart}
      />
    );
  }

  return null;
}
