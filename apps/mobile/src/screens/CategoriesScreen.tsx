import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

const categories = [
  {
    id: '1',
    name: 'Gaming',
    icon: '🎮',
    description: 'Discuss all things gaming',
    color: '#6366f1',
    threads: 1234,
  },
  {
    id: '2',
    name: 'Development',
    icon: '💻',
    description: 'Programming & web development',
    color: '#10b981',
    threads: 892,
  },
  {
    id: '3',
    name: 'Hardware & Tinkering',
    icon: '🔧',
    description: 'PC building, electronics, IoT',
    color: '#f59e0b',
    threads: 654,
  },
  {
    id: '4',
    name: 'General Discussion',
    icon: '💬',
    description: 'Off-topic & community chat',
    color: '#8b5cf6',
    threads: 432,
  },
];

export default function CategoriesScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore Categories</Text>
        <Text style={styles.subtitle}>Find the perfect place for your discussions</Text>
      </View>
      
      {categories.map((category) => (
        <TouchableOpacity
          key={category.id}
          style={[styles.categoryCard, { borderLeftColor: category.color }]}
        >
          <View style={styles.categoryHeader}>
            <Text style={styles.categoryIcon}>{category.icon}</Text>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryDescription}>{category.description}</Text>
            </View>
          </View>
          <Text style={styles.categoryThreads}>
            {category.threads} {category.threads === 1 ? 'thread' : 'threads'}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  categoryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 12,
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    color: '#666',
  },
  categoryThreads: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});
