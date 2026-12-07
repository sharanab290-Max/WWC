import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, ScrollView } from 'react-native';
import { Camera, Image as ImageIcon, Trash2, Flame, Dumbbell, Wheat, Droplets, Check, Sparkles } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';
import { api } from '../services/api';

export const Screen17UploadMeals = () => {
  const { navigateTo, saveMealEntry } = useApp();
  const [activeType, setActiveType] = useState('Breakfast');
  const [notes, setNotes] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Nutrition state
  const [nutrition, setNutrition] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
  });

  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

  const sampleFoods = [
    {
      title: 'Oatmeal & Berries',
      img: '/assets/food_oats_bowl.png',
      notes: 'Oats with banana, berries and nuts.',
      cal: 320,
      prot: 18,
      carb: 45,
      fat: 8,
    },
    {
      title: 'Grilled Paneer Salad',
      img: '/assets/food_oats_bowl.png',
      notes: 'Grilled paneer with mixed green salad and walnuts.',
      cal: 380,
      prot: 24,
      carb: 22,
      fat: 14,
    },
    {
      title: 'Dal, Roti & Veggies',
      img: '/assets/food_oats_bowl.png',
      notes: 'Yellow dal with 2 multigrain rotis and cucumber.',
      cal: 410,
      prot: 16,
      carb: 58,
      fat: 7,
    },
  ];

  const handleSelectSample = (sample: typeof sampleFoods[0]) => {
    setNotes(sample.notes);
    setNutrition({
      calories: sample.cal,
      protein: sample.prot,
      carbs: sample.carb,
      fats: sample.fat,
    });
  };

  const handleAnalyzeAI = async () => {
    setAnalyzing(true);
    try {
      const res = await api.analyzeMeal(notes, activeType);
      if (res) {
        setNutrition({
          calories: res.calories || 320,
          protein: Math.round(res.protein_g || 18),
          carbs: Math.round(res.carbs_g || 45),
          fats: Math.round(res.fats_g || 8),
        });
      }
    } catch (e) {
      // Fallback
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    await saveMealEntry({
      meal_type: activeType,
      notes,
      calories: nutrition.calories,
      protein_g: nutrition.protein,
      carbs_g: nutrition.carbs,
      fats_g: nutrition.fats,
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      navigateTo('Screen10DailyChecklist');
    }, 1200);
  };

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title="Upload Meals"
        subtitle="Track your meals and stay on plan"
        showBack={true}
        onBack={() => navigateTo('Screen16HomeDashboard')}
      />

      <View style={styles.container}>
        {/* Meal Category Tabs */}
        <View style={styles.typesRow}>
          {mealTypes.map((type) => {
            const isSelected = activeType === type;
            return (
              <TouchableOpacity
                key={type}
                style={[styles.typeChip, isSelected && styles.typeChipActive]}
                onPress={() => setActiveType(type)}
                activeOpacity={0.7}
              >
                <Text style={[styles.typeText, isSelected && styles.typeTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Upload Buttons Box */}
        <View style={styles.uploadCard}>
          <Text style={styles.uploadPrompt}>Upload Meal Photo</Text>
          <Text style={styles.uploadSub}>Take a photo or choose from gallery</Text>

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.actionMediaBtn}
              onPress={handleAnalyzeAI}
              activeOpacity={0.8}
            >
              <Camera size={18} color={colors.primary} />
              <Text style={styles.actionMediaText}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionMediaBtn}
              onPress={handleAnalyzeAI}
              activeOpacity={0.8}
            >
              <ImageIcon size={18} color={colors.primary} />
              <Text style={styles.actionMediaText}>Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Meal Photo Preview */}
        <View style={styles.previewCard}>
          <Image
            source={images.foodOats}
            style={styles.foodImage}
            resizeMode="cover"
          />
          <TouchableOpacity style={styles.deleteBtn} activeOpacity={0.8}>
            <Trash2 size={16} color="#DC2626" />
          </TouchableOpacity>
        </View>

        {/* Notes Input */}
        <View style={styles.notesBox}>
          <View style={styles.notesTop}>
            <Text style={styles.notesLabel}>Meal Notes (Optional)</Text>
            <Text style={styles.charCount}>{notes.length}/200</Text>
          </View>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Describe your meal..."
          />
          <TouchableOpacity
            style={styles.aiAnalyzeBtn}
            onPress={handleAnalyzeAI}
            disabled={analyzing}
            activeOpacity={0.8}
          >
            <Sparkles size={14} color={colors.primary} />
            <Text style={styles.aiAnalyzeText}>
              {analyzing ? 'Analyzing with AI Vision...' : 'AI Auto-Detect Nutrition'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Nutrition Summary (Estimated) */}
        <View style={styles.nutritionBox}>
          <Text style={styles.nutritionHeading}>Nutrition Summary (Estimated)</Text>
          <View style={styles.macroRow}>
            {/* Calories */}
            <View style={[styles.macroCard, { backgroundColor: '#FFF4ED' }]}>
              <Flame size={18} color="#EA580C" />
              <Text style={styles.macroVal}>{nutrition.calories}</Text>
              <Text style={styles.macroUnit}>kcal</Text>
            </View>

            {/* Protein */}
            <View style={[styles.macroCard, { backgroundColor: '#EEF7FF' }]}>
              <Dumbbell size={18} color="#2563EB" />
              <Text style={styles.macroVal}>{nutrition.protein} g</Text>
              <Text style={styles.macroUnit}>Protein</Text>
            </View>

            {/* Carbs */}
            <View style={[styles.macroCard, { backgroundColor: '#FFFBEA' }]}>
              <Wheat size={18} color="#DF7836" />
              <Text style={styles.macroVal}>{nutrition.carbs} g</Text>
              <Text style={styles.macroUnit}>Carbs</Text>
            </View>

            {/* Fats */}
            <View style={[styles.macroCard, { backgroundColor: '#F5EEFF' }]}>
              <Droplets size={18} color="#9333EA" />
              <Text style={styles.macroVal}>{nutrition.fats} g</Text>
              <Text style={styles.macroUnit}>Fats</Text>
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Check size={20} color="#FFFFFF" strokeWidth={3} />
          <Text style={styles.saveBtnText}>
            {savedSuccess ? 'Meal Saved Successfully!' : 'Save Meal ✓'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    width: '100%',
    alignSelf: 'center',
  },
  typesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  typeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    alignItems: 'center',
  },
  typeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.secondaryText,
  },
  typeTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  uploadCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 14,
  },
  uploadPrompt: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  uploadSub: {
    fontSize: 11,
    color: colors.secondaryText,
    marginTop: 2,
    marginBottom: 12,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  actionMediaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F9F0',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: '#D4EAD4',
  },
  actionMediaText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  previewCard: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    backgroundColor: '#FFFFFF',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  foodImage: {
    width: '100%',
    height: '100%',
  },
  deleteBtn: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 10,
  },
  notesBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 14,
  },
  notesTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  charCount: {
    fontSize: 11,
    color: colors.secondaryText,
  },
  notesInput: {
    fontSize: 13,
    color: colors.text,
    minHeight: 48,
    textAlignVertical: 'top',
  },
  aiAnalyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 6,
    marginTop: 6,
  },
  aiAnalyzeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  nutritionBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 18,
  },
  nutritionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  macroCard: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    gap: 2,
  },
  macroVal: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  macroUnit: {
    fontSize: 10,
    color: colors.secondaryText,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

