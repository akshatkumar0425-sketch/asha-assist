import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, CheckCircle2, AlertCircle, Volume2, ShieldCheck } from 'lucide-react';
import { blink } from '@/lib/blink';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';

const EXTRACTION_SYSTEM_PROMPT = `You are a medical data extraction expert for rural health workers in India.
Extract structured patient visit information from the provided transcript.
The transcript may be in English, Hindi, or a mix.

Identify:
1. Patient Name
2. Age (in years)
3. Symptoms (comma-separated list)
4. Pregnancy Status (boolean)
5. High Risk Flag (boolean: true if symptoms indicate emergency like high fever, severe bleeding, chest pain, difficulty breathing, or unconsciousness)
6. Category (One of: Respiratory, Digestive, Circulatory, Infectious, General Illness, Maternal Health, Pediatrics)
7. Summary (A short sentence for voice read-back, e.g., "Record saved for Anita, 25 years, with cough and fever.")
8. Next Follow-up Date (Calculated based on symptoms. Default to 7 days if not mentioned. Format: YYYY-MM-DD)

If Age or Symptoms are missing, set "needsClarification" to true and specify what's missing.

Return a JSON object only.`;

export default function VoiceCapture() {
  const { user } = useAuth();
  const [stage, setStage] = useState<'idle' | 'consent' | 'recording' | 'processing' | 'result'>('idle');
  const [isRecording, setIsRecording] = useState(false);
  const [recordResult, setRecordResult] = useState<any>(null);
  const [consentBlob, setConsentBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      stopStream();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      return stream;
    } catch (err) {
      toast.error('Microphone access denied. Please enable it in settings.');
      return null;
    }
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const startRecording = async (isConsent = false) => {
    const stream = await startStream();
    if (!stream) return;

    setDuration(0);
    chunksRef.current = [];
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      if (isConsent) {
        setConsentBlob(blob);
        setStage('idle');
        toast.success('Consent recorded successfully');
      } else {
        processRecording(blob);
      }
    };

    recorder.start();
    setIsRecording(true);
    setStage(isConsent ? 'consent' : 'recording');

    timerRef.current = setInterval(() => {
      setDuration(prev => {
        if (isConsent && prev >= 3) {
          stopRecording();
          return 3;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    stopStream();
  };

  const processRecording = async (blob: Blob) => {
    setStage('processing');
    try {
      // 1. Transcribe audio
      const base64 = await blobToBase64(blob);
      const { text: transcript } = await blink.ai.transcribeAudio({
        audio: base64,
        language: 'en' // fal-ai/whisper handles multilingual well even if set to en
      });

      if (!transcript.trim()) {
        toast.error('No speech detected. Please try again.');
        setStage('idle');
        return;
      }

      // 2. AI Extraction
      const { text: aiJson } = await blink.ai.generateText({
        messages: [
          { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
          { role: 'user', content: transcript }
        ]
      });

      const extractedData = JSON.parse(aiJson.replace(/```json|```/g, '').trim());

      if (extractedData.needsClarification) {
        toast.warning('Missing info: ' + extractedData.needsClarification);
      }

      setRecordResult({ ...extractedData, transcript });
      setStage('result');

      // 3. TTS Summary
      const { url } = await blink.ai.generateSpeech({
        text: extractedData.summary,
        voice: 'nova'
      });
      new Audio(url).play();

      // 4. Save to DB
      await blink.db.records.create({
        id: `rec_${Date.now()}`,
        patientName: extractedData.patientName,
        age: extractedData.age,
        symptoms: extractedData.symptoms,
        category: extractedData.category,
        isHighRisk: extractedData.isHighRisk ? '1' : '0',
        isPregnant: extractedData.isPregnant ? '1' : '0',
        nextFollowUp: extractedData.nextFollowUp,
        notes: transcript,
        userId: user?.id,
        createdAt: new Date().toISOString()
      });

      toast.success('Visit saved successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to process recording. Please check your internet.');
      setStage('idle');
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Visit Recorder</h1>
        <p className="text-xl text-slate-600">Record patient visit and ASHA worker summary.</p>
      </div>

      {!consentBlob && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-10 mb-8 text-center">
          <ShieldCheck className="w-16 h-16 text-amber-600 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-amber-900 mb-4">Patient Consent Required</h2>
          <p className="text-lg text-amber-800 mb-8">
            Please record a 3-second consent from the patient before proceeding.
          </p>
          <button
            onClick={() => stage !== 'consent' ? startRecording(true) : stopRecording()}
            disabled={stage === 'processing'}
            className={`w-full py-6 rounded-2xl text-xl font-bold shadow-lg transition-all flex items-center justify-center gap-3 ${
              stage === 'consent' ? 'bg-red-600 text-white animate-pulse' : 'bg-amber-600 text-white'
            }`}
          >
            {stage === 'consent' ? (
              <><Square className="w-8 h-8" /> Stop ({duration}s)</>
            ) : (
              <><Mic className="w-8 h-8" /> Record Consent</>
            )}
          </button>
        </div>
      )}

      {consentBlob && stage !== 'result' && (
        <div className="flex flex-col items-center">
          <div className="relative mb-12">
            <div className={`absolute -inset-8 rounded-full blur-2xl opacity-20 transition-all duration-500 ${
              isRecording ? 'bg-primary scale-125' : 'bg-slate-300 scale-100'
            }`} />
            <button
              onClick={() => isRecording ? stopRecording() : startRecording(false)}
              disabled={stage === 'processing'}
              className={`relative w-48 h-48 rounded-full flex flex-col items-center justify-center gap-2 shadow-2xl transition-all active:scale-95 ${
                isRecording 
                  ? 'bg-red-600 text-white' 
                  : stage === 'processing' 
                    ? 'bg-slate-100 text-slate-400' 
                    : 'bg-primary text-white hover:scale-105'
              }`}
            >
              {stage === 'processing' ? (
                <Loader2 className="w-16 h-16 animate-spin" />
              ) : isRecording ? (
                <>
                  <Square className="w-12 h-12" />
                  <span className="font-bold text-xl">{duration}s</span>
                </>
              ) : (
                <>
                  <Mic className="w-12 h-12" />
                  <span className="font-bold text-xl">Tap to Record</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm w-full">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Volume2 className="w-6 h-6 text-primary" />
              Instructions
            </h3>
            <ul className="text-lg text-slate-600 space-y-3">
              <li>• Speak clearly in Hindi or English.</li>
              <li>• Mention patient name, age, and symptoms.</li>
              <li>• Mention if the patient is pregnant.</li>
              <li>• State your visit summary at the end.</li>
            </ul>
          </div>
        </div>
      )}

      {stage === 'result' && recordResult && (
        <div className="space-y-6 animate-fade-in">
          <div className={`rounded-3xl p-10 border-2 ${
            recordResult.isHighRisk ? 'bg-red-50 border-red-200' : 'bg-white border-slate-100 shadow-xl'
          }`}>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl ${recordResult.isHighRisk ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  {recordResult.isHighRisk ? <AlertCircle className="w-10 h-10" /> : <CheckCircle2 className="w-10 h-10" />}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">{recordResult.patientName}</h2>
                  <p className="text-xl text-slate-500">{recordResult.age} Years • {recordResult.category}</p>
                </div>
              </div>
              {recordResult.isHighRisk && (
                <span className="bg-red-600 text-white px-6 py-2 rounded-full font-bold text-lg animate-pulse">
                  HIGH RISK
                </span>
              )}
            </div>

            <div className="space-y-8">
              <div>
                <h4 className="text-lg font-bold text-slate-400 uppercase tracking-wider mb-2">Symptoms</h4>
                <div className="flex flex-wrap gap-2">
                  {recordResult.symptoms.split(',').map((s: string) => (
                    <span key={s} className="bg-slate-100 text-slate-800 px-4 py-2 rounded-xl text-lg font-semibold">
                      {s.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-50 p-6 rounded-2xl">
                  <p className="text-sm font-bold text-slate-400 uppercase mb-1">Maternal Status</p>
                  <p className="text-xl font-bold text-slate-900">{recordResult.isPregnant ? 'Pregnant' : 'Not Pregnant'}</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-2xl">
                  <p className="text-sm font-bold text-slate-400 uppercase mb-1">Next Follow-up</p>
                  <p className="text-xl font-bold text-slate-900">{recordResult.nextFollowUp}</p>
                </div>
              </div>

              <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
                <p className="text-sm font-bold text-primary uppercase mb-1">Voice Feedback</p>
                <p className="text-xl font-medium text-slate-800">{recordResult.summary}</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setStage('idle');
              setRecordResult(null);
            }}
            className="w-full py-6 bg-slate-900 text-white text-xl font-bold rounded-2xl hover:bg-slate-800 transition-all"
          >
            Record Next Visit
          </button>
        </div>
      )}
    </div>
  );
}
