import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDateTime } from '../utils';
import type { OrdemServico, OsStatus } from '../types';

type Props = {
  item: OrdemServico;
  onAdvanceStatus: (id: string, currentStatus: OsStatus) => void;
};

const STATUS_COLORS: Record<OsStatus, string> = {
  pendente: '#F59E0B',
  em_atendimento: '#2563EB',
  finalizada: '#16A34A',
};

const STATUS_TEXT: Record<OsStatus, string> = {
  pendente: 'Pendente',
  em_atendimento: 'Em atendimento',
  finalizada: 'Finalizada',
};

export function OsCard({ item, onAdvanceStatus }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.number}>{item.numero}</Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLORS[item.status] }]}>
          <Text style={styles.badgeText}>{STATUS_TEXT[item.status]}</Text>
        </View>
      </View>

      <Text style={styles.title}>{item.titulo}</Text>
      <Text style={styles.text}>Produtos vinculados: {item.produtos.length}</Text>
      <Text style={styles.description}>{item.descricao || 'Sem descrição'}</Text>

      <View style={styles.productsBox}>
        {item.produtos.map((produto) => (
          <View key={produto.id} style={styles.productItem}>
            <Text style={styles.productTitle}>{produto.nome || 'Produto sem nome'}</Text>
            <Text style={styles.productText}>Marca: {produto.marca || 'Não informada'}</Text>
            <Text style={styles.productText}>Peso: {produto.peso || 'Não informado'}</Text>
            <Text style={styles.productText}>Código: {produto.barcode || 'Não informado'}</Text>
            <Text style={styles.productText}>Fotos do produto: {produto.fotos.length}</Text>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.date}>Atualizado: {formatDateTime(item.updatedAt)}</Text>
        {item.pendingSync ? (
          <Text style={styles.sync}>Pendente sync</Text>
        ) : (
          <Text style={styles.synced}>Sincronizado</Text>
        )}
      </View>

      {item.status !== 'finalizada' && (
        <Pressable style={styles.action} onPress={() => onAdvanceStatus(item.id, item.status)}>
          <Text style={styles.actionText}>
            {item.status === 'pendente' ? 'Iniciar atendimento' : 'Finalizar OS'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  number: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  text: {
    fontSize: 13,
    color: '#334155',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#475569',
    marginTop: 8,
    marginBottom: 10,
  },
  productsBox: {
    marginTop: 8,
    gap: 8,
  },
  productItem: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 10,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  productText: {
    fontSize: 12,
    color: '#475569',
    marginBottom: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  date: {
    fontSize: 12,
    color: '#64748B',
  },
  sync: {
    fontSize: 12,
    color: '#B45309',
    fontWeight: '700',
  },
  synced: {
    fontSize: 12,
    color: '#15803D',
    fontWeight: '700',
  },
  action: {
    marginTop: 14,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});