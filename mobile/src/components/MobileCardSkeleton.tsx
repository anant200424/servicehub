import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ShimmerPlaceholder } from './ShimmerPlaceholder';

export const MobileServiceCardSkeleton: React.FC = () => {
  return (
    <View style={styles.card}>
      <ShimmerPlaceholder width={100} height={100} borderRadius={14} style={styles.image} />
      <View style={styles.info}>
        <ShimmerPlaceholder width="80%" height={16} borderRadius={4} />
        <ShimmerPlaceholder width="45%" height={12} borderRadius={4} style={{ marginTop: 8 }} />
        <View style={styles.priceRow}>
          <ShimmerPlaceholder width={60} height={20} borderRadius={4} />
          <ShimmerPlaceholder width={72} height={32} borderRadius={16} />
        </View>
      </View>
    </View>
  );
};

export const MobileCategorySkeleton: React.FC = () => {
  return (
    <View style={styles.catPill}>
      <ShimmerPlaceholder width={24} height={24} borderRadius={12} />
      <ShimmerPlaceholder width={64} height={14} borderRadius={4} style={{ marginLeft: 8 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  image: {
    marginRight: 12,
  },
  info: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
});
