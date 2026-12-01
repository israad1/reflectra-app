import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export default function JournalHistoryScreen() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    const fetchEntries = async () => {
      const q = query(collection(db, 'journals'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEntries(data);
    };
    fetchEntries();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>📖 Journal History</Text>
      {entries.map(entry => (
        <View key={entry.id} style={styles.entry}>
          <Text style={styles.meta}>{entry.day} • {entry.date} • {entry.time}</Text>
          <Text style={styles.text}>✍️ {entry.text}</Text>
          <Text style={styles.label}>AI Insight:</Text>
          <Text style={styles.summary}>{entry.gptSummary || 'Still processing...'}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  heading: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  entry: {
    marginBottom: 25,
    backgroundColor: '#f4f4f4',
    padding: 15,
    borderRadius: 10
  },
  meta: { fontSize: 12, color: '#777', marginBottom: 5 },
  text: { marginBottom: 10 },
  label: { fontWeight: 'bold', marginBottom: 5 },
  summary: { fontStyle: 'italic', color: '#333' }
});
