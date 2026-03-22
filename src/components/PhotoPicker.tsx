import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { makeId } from '../utils';
import type { OsPhoto } from '../types';

type Props = {
  value: OsPhoto[];
  onChange: (photos: OsPhoto[]) => void;
};

export function PhotoPicker({ value, onChange }: Props) {
  const pickImage = async () => {
    if (value.length >= 5) {
      Alert.alert('Limite atingido', 'Você pode adicionar no máximo 5 fotos.');
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para selecionar imagens.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.7,
      selectionLimit: Math.max(1, 5 - value.length),
    });

    if (result.canceled) return;

    const next = result.assets.map((asset) => ({
      id: makeId(),
      uri: asset.uri,
      fileName: asset.fileName,
      mimeType: asset.mimeType,
    }));

    onChange([...value, ...next].slice(0, 5));
  };

  const removePhoto = (id: string) => {
    onChange(value.filter((item) => item.id !== id));
  };

  return (
    <View>
      <Pressable style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>Selecionar fotos</Text>
      </Pressable>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {value.map((photo) => (
          <View key={photo.id} style={styles.thumbWrapper}>
            <Image source={photo.uri} style={styles.thumb} contentFit="cover" />
            <Pressable onPress={() => removePhoto(photo.id)} style={styles.removeBtn}>
              <Text style={styles.removeText}>X</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  list: {
    gap: 10,
    paddingTop: 12,
  },
  thumbWrapper: {
    position: 'relative',
  },
  thumb: {
    width: 82,
    height: 82,
    borderRadius: 12,
    backgroundColor: '#CBD5E1',
  },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
  },
});