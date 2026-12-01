// JournalScreen.js
import React, { useState, useRef } from 'react';                // React core + hooks
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
  ActivityIndicator
} from 'react-native';                                          // UI components
import axios from 'axios';                                      // HTTP client
import { db } from '../firebase';                               // Firestore instance
import {
  collection,
  addDoc,
  setDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';                                    // Firestore helpers

export default function JournalScreen() {
  // ──────────────────────────────────────────────────────────────────────────────
  // State variables
  // ──────────────────────────────────────────────────────────────────────────────
  const [entry, setEntry] = useState('');            // Current journal text
  const [response, setResponse] = useState('');      // AI feedback text
  const [loading, setLoading] = useState(false);     // Spinner on/off
  const [canAnalyze, setCanAnalyze] = useState(true); // Enable Analyze button
  const typingTimeout = useRef(null);                // Debounce timer

  // ──────────────────────────────────────────────────────────────────────────────
  // Called on every keystroke in the TextInput
  // ──────────────────────────────────────────────────────────────────────────────
  const handleTextChange = (text) => {
    setEntry(text);              // Update journal draft
    setCanAnalyze(false);        // Disable the Analyze button immediately

    // Clear any existing debounce timer
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }

    // Start a new timer: when user stops typing for 0.8s, re-enable Analyze
    typingTimeout.current = setTimeout(() => {
      setCanAnalyze(true);
    }, 800);
  };

  // ──────────────────────────────────────────────────────────────────────────────
  // Triggered when user taps “Analyze with AI”
  // ──────────────────────────────────────────────────────────────────────────────
  const analyzeJournal = async () => {
    if (!entry.trim()) return;   // Guard: don't send empty entries
    setLoading(true);            // Show spinner
    setCanAnalyze(false);        // Prevent double-taps

    let aiReply = '';
    try {
      // ──────────────────────────────────────────────────────────────────────────
      // 1) Call Together.ai’s LLaMA-3 API
      // ──────────────────────────────────────────────────────────────────────────
      const result = await axios.post(
        'https://api.together.xyz/v1/chat/completions',  // Together.ai endpoint
        {
          model: 'meta-llama/Llama-3-8b-chat-hf',         // Fast, emotion-aware model
          messages: [
            {
              role: 'system',
              content: `
You are a blunt but compassionate therapist. When given a journal entry, you:
– Analyze the emotional tone honestly, but gently.
– Point out patterns not too obviously be gentel, and repeated behaviors.
– Offer practical, clear next steps and be compassionate.
– Speak directly—never mention you're an AI or refer to "the user. also don't be wordy be consise and nice. Avoid Soundind Like AI and have 
more of a Human tone."
              `
            },
            {
              role: 'user',
              content: `Analyze this journal entry:\n\n${entry}`
            }
          ]
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.EXPO_PUBLIC_TOGETHER_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Extract and store the assistant’s reply
      aiReply = result.data.choices[0].message.content.trim();
      setResponse(aiReply);
    } catch (err) {
      // ──────────────────────────────────────────────────────────────────────────
      // 2) Error handling: rate limits vs. other errors
      // ──────────────────────────────────────────────────────────────────────────
      if (err.response?.status === 429) {
        setResponse('Rate limit hit—please wait a moment.');
      } else {
        setResponse('Error analyzing. Try again later.');
      }
      console.error('AI call error:', err);
    } finally {
      // ──────────────────────────────────────────────────────────────────────────
      // 3) Stop spinner immediately after AI call returns or fails
      // ──────────────────────────────────────────────────────────────────────────
      setLoading(false);
    }

    // ──────────────────────────────────────────────────────────────────────────────
    // 4) Firestore writes in background—UI isn’t blocked by DB latency
    // ──────────────────────────────────────────────────────────────────────────────
    try {
      // Create main journal document
      const journalRef = await addDoc(collection(db, 'journals'), {
        text: entry,
        timestamp: serverTimestamp(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        day: new Date().toLocaleDateString('en-US', { weekday: 'long' })
      });

      // Save the two chat messages as a sub-collection
      await setDoc(doc(db, 'journals', journalRef.id, 'chat', '1'), {
        role: 'user',
        content: entry,
        timestamp: serverTimestamp()
      });
      await setDoc(doc(db, 'journals', journalRef.id, 'chat', '2'), {
        role: 'assistant',
        content: aiReply,
        timestamp: serverTimestamp()
      });
    } catch (writeErr) {
      console.error('Firestore write error:', writeErr);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────────
  // Render UI
  // ──────────────────────────────────────────────────────────────────────────────
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Heading */}
      <Text style={styles.heading}>Write your thoughts</Text>

      {/* Journal input */}
      <TextInput
        multiline
        style={styles.input}
        value={entry}
        onChangeText={handleTextChange}
        placeholder="Start writing here..."
      />

      {/* Analyze button */}
      <Button
        title="Analyze with AI"
        onPress={analyzeJournal}
        disabled={loading || !canAnalyze}
      />

      {/* Spinner: only while loading */}
      {loading && (
        <ActivityIndicator style={{ marginTop: 10 }} size="large" />
      )}

      {/* AI feedback: only when we have a response and spinner is hidden */}
      {!loading && response !== '' && (
        <View style={styles.responseBox}>
          <Text style={styles.responseLabel}>AI Insight:</Text>
          <Text>{response}</Text>
        </View>
      )}
    </ScrollView>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Stylesheet
// ──────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    padding: 20
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 10,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 10,
    borderRadius: 8
  },
  responseBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f2f2f2',
    borderRadius: 8
  },
  responseLabel: {
    fontWeight: 'bold',
    marginBottom: 5
  }
});
