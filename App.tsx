import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  Pressable,
  View,
} from 'react-native';
import { StatusTabs } from './src/components/StatusTabs';
import { NewOsModal } from './src/components/NewOsModal';
import { OsCard } from './src/components/OsCard';
import { getOrders, markAllSynced, updateOrderStatus, upsertOrder } from './src/storage';
import type { OrdemServico, OsStatus } from './src/types';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrdemServico[]>([]);
  const [tab, setTab] = useState<OsStatus>('pendente');
  const [modalVisible, setModalVisible] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    const items = await getOrders();
    setOrders(items);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const counts = useMemo(
    () => ({
      pendente: orders.filter((item) => item.status === 'pendente').length,
      em_atendimento: orders.filter((item) => item.status === 'em_atendimento').length,
      finalizada: orders.filter((item) => item.status === 'finalizada').length,
    }),
    [orders],
  );

  const filtered = useMemo(() => orders.filter((item) => item.status === tab), [orders, tab]);

  const handleSave = async (order: OrdemServico) => {
    const next = await upsertOrder(order);
    setOrders(next);
    setTab('pendente');
  };

  const handleAdvanceStatus = async (id: string, currentStatus: OsStatus) => {
    const nextStatus: OsStatus = currentStatus === 'pendente' ? 'em_atendimento' : 'finalizada';
    const next = await updateOrderStatus(id, nextStatus);
    setOrders(next);
  };

  const handleSync = async () => {
    const pending = orders.filter((item) => item.pendingSync);

    if (!pending.length) {
      Alert.alert('Sincronização', 'Não há registros pendentes para sincronizar.');
      return;
    }

    // MVP: aqui você trocaria por chamadas reais para o backend.
    // Ex.: enviar produtos/OS/fotos e somente depois marcar synced.
    await new Promise((resolve) => setTimeout(resolve, 800));
    const next = await markAllSynced();
    setOrders(next);
    Alert.alert('Sucesso', `${pending.length} OS sincronizada(s) com sucesso.`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>OS Offline</Text>
            <Text style={styles.subtitle}>Controle local com sincronização posterior</Text>
          </View>

          <Pressable style={styles.syncBtn} onPress={handleSync}>
            <Text style={styles.syncBtnText}>Sync</Text>
          </Pressable>
        </View>

        <StatusTabs value={tab} counts={counts} onChange={setTab} />

        {loading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Carregando...</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Nenhuma OS nesta aba</Text>
            <Text style={styles.emptyText}>Crie uma OS e ela aparecerá como card aqui.</Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <OsCard item={item} onAdvanceStatus={handleAdvanceStatus} />
            )}
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
          />
        )}

        <Pressable style={styles.fab} onPress={() => setModalVisible(true)}>
          <Text style={styles.fabText}>+ Nova OS</Text>
        </Pressable>
      </View>

      <NewOsModal visible={modalVisible} onClose={() => setModalVisible(false)} onSave={handleSave} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  syncBtn: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  syncBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    backgroundColor: '#0F172A',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 14,
    elevation: 3,
  },
  fabText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});