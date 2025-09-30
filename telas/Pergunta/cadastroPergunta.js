import { useState, useEffect, memo, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ScrollView,

} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { getAllThemes, addQuestion, addAlternative, updateQuestion, getQuestionWithAlternatives } from '../../services/dbServices';


export default function CadastroPergunta({ navigation, route }) {
  const [formData, setFormData] = useState({
    pergunta: '',
    tema: null,
    explicacao: '',
    alternativas: [
      { id: 1, texto: '', correta: false },
      { id: 2, texto: '', correta: false },
      { id: 3, texto: '', correta: false },
      { id: 4, texto: '', correta: false },
    ],
  });

  const [modalTemaVisible, setModalTemaVisible] = useState(false);
  const [temasDisponiveis, setTemasDisponiveis] = useState([]);
  const perguntaEdit = route?.params?.pergunta || null;

  useEffect(() => {
    if (perguntaEdit) {
      (async () => {
        const data = await getQuestionWithAlternatives(perguntaEdit.id);
        if (data) {
          setFormData({
            id: data.id,
            pergunta: data.question,
            tema: { id: data.theme_id },
            explicacao: '',
            alternativas: data.alternatives.map((alt, idx) => ({
              id: idx + 1,
              texto: alt.alternative,
              correta: idx + 1 === data.correct_answer,
            })),
          });
        }
      })();
    }
  }, [perguntaEdit]);

  // Carregar temas do banco
  useEffect(() => {
    const loadTemas = async () => {
      const temas = await getAllThemes();
      setTemasDisponiveis(temas);
    };
    loadTemas();
  }, []);

  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  // Atualização localizada para não recriar todos os itens
  const handleAlternativaChange = useCallback((id, field, value) => {
    setFormData(prev => {
      const novas = [...prev.alternativas];
      const idx = novas.findIndex(a => a.id === id);
      if (idx !== -1) novas[idx] = { ...novas[idx], [field]: value };
      return { ...prev, alternativas: novas };
    });
  }, []);

  const handleAlternativaCorreta = useCallback((id) => {
    setFormData(prev => ({
      ...prev,
      alternativas: prev.alternativas.map(alt =>
        alt.id === id ? { ...alt, correta: true } : { ...alt, correta: false }
      ),
    }));
  }, []);


  const validarFormulario = () => {
    if (!formData.pergunta.trim()) {
      Alert.alert('Erro', 'Por favor, digite a pergunta');
      return false;
    }
    if (!formData.tema) {
      Alert.alert('Erro', 'Por favor, selecione um tema');
      return false;
    }
    for (let i = 0; i < 4; i++) {
      if (!formData.alternativas[i].texto.trim()) {
        Alert.alert('Erro', `Preencha a alternativa ${String.fromCharCode(65 + i)}`);
        return false;
      }
    }

    const correta = formData.alternativas.find(a => a.correta);
    if (!correta) {
      Alert.alert('Erro', 'Selecione a alternativa correta');
      return false;
    }

    return true;
  };

  const handleSalvar = async () => {
    if (!validarFormulario()) return;

    try {
      if (formData.id) {
        // Atualizar pergunta existente
        const updated = await updateQuestion(formData.id, {
          pergunta: formData.pergunta,
          tema_id: formData.tema.id,
          correct_answer: formData.alternativas.findIndex(alt => alt.correta) + 1,
        });

        if (updated) {
          Alert.alert('Sucesso!', 'Pergunta atualizada com sucesso!', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } else {
          Alert.alert('Erro', 'Não foi possível atualizar a pergunta.');
        }
      } else {
        // Criar nova
        const pergunta = {
          question: formData.pergunta,
          theme_id: formData.tema.id,
          correct_answer: formData.alternativas.findIndex(alt => alt.correta) + 1,
        };

        const insertedId = await addQuestion(pergunta);
        if (insertedId) {
          for (let alt of formData.alternativas) {
            await addAlternative({
              alternative: alt.texto,
              question_id: insertedId,
            });
          }
          Alert.alert('Sucesso!', 'Pergunta cadastrada com sucesso!', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } else {
          Alert.alert('Erro', 'Não foi possível salvar a pergunta.');
        }
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Falha ao salvar a pergunta.');
    }
  };

  // Item de alternativa memorizado (evita perder foco)
  const AlternativaItem = memo(({ alternativa, index, onChange, onToggleCorrect }) => (
    <View style={styles.alternativaContainer}>
      <View style={styles.alternativaHeader}>
        <Text style={styles.alternativaLabel}>
          Alternativa {String.fromCharCode(65 + index)}
        </Text>

        <View style={styles.alternativaActions}>
          <TouchableOpacity
            style={[
              styles.corretaButton,
              alternativa.correta && styles.corretaButtonSelecionada
            ]}
            onPress={() => onToggleCorrect(alternativa.id)}
          >
            <Ionicons
              name="checkmark"
              size={16}
              color={alternativa.correta ? '#FFFFFF' : '#4361EE'}
            />
            <Text
              style={[
                styles.corretaButtonText,
                alternativa.correta && styles.corretaButtonTextSelecionada,
              ]}
            >
              Correta
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        style={styles.alternativaInput}
        placeholder={`Digite a alternativa ${String.fromCharCode(65 + index)}...`}
        placeholderTextColor="#94A3B8"
        value={alternativa.texto}
        onChangeText={(text) => onChange(alternativa.id, 'texto', text)}
        multiline={true}
        blurOnSubmit={false}
        keyboardType="default"
      />
    </View>
  ));

  const TemaOption = ({ tema }) => (
    <TouchableOpacity
      style={[styles.temaOption, { borderLeftColor: tema.color || '#4361EE' }]}
      onPress={() => {
        handleInputChange('tema', tema);
        setModalTemaVisible(false);
      }}
    >
      <View style={[styles.temaCor, { backgroundColor: tema.color || '#4361EE' }]} />
      <Text style={styles.temaNome}>{tema.name}</Text>
    </TouchableOpacity>
  );

  // Header da lista (Tema + Pergunta + rótulo de alternativas)
  const ListHeader = () => (
    <View style={styles.formCard}>
      {/* Tema */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Tema *</Text>
        <TouchableOpacity style={styles.temaSelector} onPress={() => setModalTemaVisible(true)}>
          <Text
            style={[
              styles.temaSelectorText,
              !formData.tema && styles.temaSelectorPlaceholder,
            ]}
          >
            {formData.tema?.name || 'Selecione um tema'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* Pergunta */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Pergunta *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Digite a pergunta..."
          placeholderTextColor="#94A3B8"
          multiline={true}
          keyboardType="default"
          value={formData.pergunta}
          onChangeText={(text) => setFormData(prev => ({ ...prev, pergunta: text }))}
        />
      </View>

      {/* Título Alternativas */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Alternativas *</Text>
      </View>
    </View>
  );

  // Footer da lista (botões)
  const ListFooter = () => (
    <View style={styles.actions}>
      <TouchableOpacity style={styles.btnSalvar} onPress={handleSalvar}>
        <Ionicons name="save" size={20} color="#FFFFFF" />
        <Text style={styles.btnSalvarText}>Salvar Pergunta</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnCancelar} onPress={() => navigation.goBack()}>
        <Ionicons name="close" size={20} color="#4361EE" />
        <Text style={styles.btnCancelarText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header da tela */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Pergunta</Text>
        <View style={styles.headerRight} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={20} // opcional: espaço extra para não cobrir inputs
      >
        <ListHeader />

        {formData.alternativas.map((alt, index) => (
          <AlternativaItem
            key={alt.id}
            alternativa={alt}
            index={index}
            onChange={handleAlternativaChange}
            onToggleCorrect={handleAlternativaCorreta}
          />
        ))}

        <ListFooter />
      </KeyboardAvoidingView>

      {/* Modal Temas */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalTemaVisible}
        onRequestClose={() => setModalTemaVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Tema</Text>
              <TouchableOpacity onPress={() => setModalTemaVisible(false)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.temasList} keyboardShouldPersistTaps="handled">
              {temasDisponiveis.map((tema) => (
                <TemaOption key={tema.id} tema={tema} />
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#4361EE',
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#FFFFFF' },
  headerRight: { width: 34 },
  keyboardAvoid: { flex: 1 },
  listContent: { padding: 20, paddingBottom: 40 },

  formCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  formGroup: { marginBottom: 18 },
  label: { fontSize: 16, fontWeight: '600', color: '#4CC9F0', marginBottom: 8 },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },

  temaSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 15,
  },
  temaSelectorText: { flex: 1, color: '#FFFFFF', fontSize: 16 },
  temaSelectorPlaceholder: { color: '#94A3B8' },

  // Alternativa
  alternativaContainer: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  alternativaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  alternativaLabel: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  alternativaActions: { flexDirection: 'row', gap: 8 },
  corretaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#4361EE',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  corretaButtonSelecionada: { backgroundColor: '#4361EE' },
  corretaButtonText: { color: '#4361EE', fontWeight: '600', fontSize: 12 },
  corretaButtonTextSelecionada: { color: '#FFFFFF' },
  removerButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: '#F72585',
    borderRadius: 999,
  },
  alternativaInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 15,
  },

  // Footer (ações)
  actions: { gap: 12, marginTop: 8, marginBottom: 24 },
  btnSalvar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#4361EE',
    borderRadius: 12,
    padding: 16,
  },
  btnSalvarText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  btnCancelar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#4361EE',
    borderRadius: 12,
    padding: 16,
  },
  btnCancelarText: { fontSize: 16, fontWeight: '600', color: '#4361EE' },

  // Modal Temas
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 420,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '600', color: '#4CC9F0' },
  temasList: { maxHeight: 360 },

  // Opção de tema
  temaOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    borderLeftWidth: 4,
    padding: 12,
    marginBottom: 10,
    gap: 10,
  },
  temaCor: { width: 16, height: 16, borderRadius: 8 },
  temaNome: { color: '#FFFFFF', fontSize: 16, fontWeight: '500' },
});