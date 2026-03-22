import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { lookupProductForForm } from '../barcode-product-lookup';

type Props = {
  visible: boolean;
  onClose: () => void;
  onScanned: (code: any) => void;
};

export function BarcodeScannerModal({ visible, onClose, onScanned }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const handleScan = async (code: string) => {
    const result = await lookupProductForForm(code);

    if (!result.found || !result.formData) {
      console.log("Não encontrado:", result.message);
      return;
    }
    console.log(code, '\n', result.formData)
    if (scanned) return;
    setScanned(true);
    onScanned(result.formData);
    onClose();
    setTimeout(() => setScanned(false), 500);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.title}>Ler código de barras</Text>

          {!permission?.granted ? (
            <View style={styles.centered}>
              <Text style={styles.helper}>Permita o uso da câmera para escanear.</Text>
              <Pressable style={styles.primaryBtn} onPress={requestPermission}>
                <Text style={styles.primaryBtnText}>Permitir câmera</Text>
              </Pressable>
            </View>
          ) : (
            <CameraView
              style={styles.camera}
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
              }}
              onBarcodeScanned={({ data }) => handleScan(data)}
            />
          )}

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Fechar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  camera: {
    height: 320,
    borderRadius: 16,
    overflow: 'hidden',
  },
  helper: {
    color: '#475569',
    marginBottom: 12,
    textAlign: 'center',
  },
  centered: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  closeBtn: {
    marginTop: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});