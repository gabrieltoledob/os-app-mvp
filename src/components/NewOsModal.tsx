import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';
import { PhotoPicker } from './PhotoPicker';
import { BarcodeScannerModal } from './BarCodeScannerModal';
import { makeId, makeOsNumber } from '../utils';
import type { OrdemServico, OsPhoto, OsProduto, Product } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (order: OrdemServico) => void;
};

export function NewOsModal({ visible, onClose, onSave }: Props) {
  const [scannerVisible, setScannerVisible] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');

  const [produtos, setProdutos] = useState<OsProduto[]>([]);

  const [produtoNome, setProdutoNome] = useState('');
  const [marca, setMarca] = useState('');
  const [peso, setPeso] = useState('');
  const [barcode, setBarcode] = useState('');
  const [produtoFotos, setProdutoFotos] = useState<OsPhoto[]>([]);

  const resetProdutoForm = () => {
    setProdutoNome('');
    setMarca('');
    setPeso('');
    setBarcode('');
    setProdutoFotos([]);
  };

  const resetForm = () => {
    setTitulo('');
    setDescricao('');
    setProdutos([]);
    resetProdutoForm();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleAddProduto = () => {
    if (!produtoNome.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome do produto.');
      return;
    }

    if (produtoFotos.length === 0) {
      Alert.alert('Fotos obrigatórias', 'Adicione pelo menos uma foto para o produto.');
      return;
    }

    const novoProduto: OsProduto = {
      id: makeId(),
      nome: produtoNome.trim(),
      marca: marca.trim(),
      peso: peso.trim(),
      barcode: barcode.trim(),
      fotos: produtoFotos,
    };

    setProdutos((prev) => [...prev, novoProduto]);
    resetProdutoForm();
  };

  const handleRemoveProduto = (id: string) => {
    setProdutos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    if (!titulo.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o título da OS.');
      return;
    }

    if (produtos.length === 0) {
      Alert.alert('Produto obrigatório', 'Adicione pelo menos um produto na OS.');
      return;
    }

    const now = new Date().toISOString();

    const payload: OrdemServico = {
      id: makeId(),
      numero: makeOsNumber(),
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      produtos,
      status: 'pendente',
      createdAt: now,
      updatedAt: now,
      pendingSync: true,
    };

    onSave(payload);
    handleClose();
  };

  const handleFindItem = (item: Product) => {
    setBarcode(item.barcode)
    setProdutoNome(item.produtoNome)
    setMarca(item.marca ?? '')
  }

  return (
    <>
      <Modal visible={visible} animationType="slide">
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Nova OS</Text>
            <Pressable onPress={handleClose}>
              <Text style={styles.close}>Fechar</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            <Field label="Título *">
              <TextInput
                value={titulo}
                onChangeText={setTitulo}
                style={styles.input}
                placeholder="Ex: Verificar itens coletados"
              />
            </Field>

            <Field label="Descrição">
              <TextInput
                value={descricao}
                onChangeText={setDescricao}
                style={[styles.input, styles.textArea]}
                placeholder="Descreva a ocorrência"
                multiline
              />
            </Field>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Adicionar produto</Text>

              <Field label="Produto *">
                <TextInput
                  value={produtoNome}
                  onChangeText={setProdutoNome}
                  style={styles.input}
                  placeholder="Ex: Arroz"
                />
              </Field>

              <Field label="Marca">
                <TextInput
                  value={marca}
                  onChangeText={setMarca}
                  style={styles.input}
                  placeholder="Ex: Marca X"
                />
              </Field>

              <Field label="Peso">
                <TextInput
                  value={peso}
                  onChangeText={setPeso}
                  style={styles.input}
                  placeholder="Ex: 5kg"
                />
              </Field>

              <Field label="Código de barras">
                <View style={styles.barcodeRow}>
                  <TextInput
                    value={barcode}
                    onChangeText={setBarcode}
                    style={[styles.input, styles.barcodeInput]}
                    placeholder="Digite ou escaneie"
                  />
                  <Pressable style={styles.scanBtn} onPress={() => setScannerVisible(true)}>
                    <Text style={styles.scanBtnText}>Escanear</Text>
                  </Pressable>
                </View>
              </Field>

              <Field label="Fotos do produto (máx. 5)">
                <PhotoPicker value={produtoFotos} onChange={setProdutoFotos} />
              </Field>

              <Pressable style={styles.addBtn} onPress={handleAddProduto}>
                <Text style={styles.addBtnText}>Adicionar produto</Text>
              </Pressable>

              <View style={styles.productList}>
                {produtos.map((produto) => (
                  <View key={produto.id} style={styles.productCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.productCardTitle}>{produto.nome}</Text>
                      <Text style={styles.productCardText}>Marca: {produto.marca || 'Não informada'}</Text>
                      <Text style={styles.productCardText}>Peso: {produto.peso || 'Não informado'}</Text>
                      <Text style={styles.productCardText}>Código: {produto.barcode || 'Não informado'}</Text>
                      <Text style={styles.productCardText}>Fotos: {produto.fotos.length}</Text>
                    </View>

                    <Pressable onPress={() => handleRemoveProduto(produto.id)} style={styles.removeBtn}>
                      <Text style={styles.removeBtnText}>Remover</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Salvar OS offline</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanned={(code) => { handleFindItem(code) }}
      />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6 }}>
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  close: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  barcodeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  barcodeInput: {
    flex: 1,
  },
  scanBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  scanBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  addBtn: {
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  addBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  productList: {
    marginTop: 14,
    gap: 10,
  },
  productCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  productCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  productCardText: {
    fontSize: 12,
    color: '#475569',
    marginBottom: 2,
  },
  removeBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  removeBtnText: {
    color: '#B91C1C',
    fontWeight: '700',
    fontSize: 12,
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  saveBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});