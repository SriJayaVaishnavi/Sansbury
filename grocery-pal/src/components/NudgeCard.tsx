import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkle, Plus, Repeat, X, Check, ChevronRight, Gift, Heart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBasket } from '@/context/BasketContext';
import { Product, NudgeRecommendation } from '@/context/BasketContext';

const NudgeCard: React.FC = () => {
  const { state, dispatch, addItem, removeItem } = useBasket();
  const [selectedAlternative, setSelectedAlternative] = useState<Product | null>(null);
  const [showAlternatives, setShowAlternatives] = useState(false);
  
  if (!state.nudgeRecommendation) return null;

  const { nudgeRecommendation } = state;

  // 👇 Use structured `category` for logic
  const isNutAllergyNudge = nudgeRecommendation.category === 'nut-free';
  const isProteinNudge = nudgeRecommendation.category === 'protein';
  const isHealthyNudge = nudgeRecommendation.category === 'healthy';

  // Alternatives only for nut allergy nudges
  const alternatives = isNutAllergyNudge ? state.recommendations.slice(0, 3) : [];

  const handleAdd = () => {
    if (nudgeRecommendation.type === 'swap' && nudgeRecommendation.originalProduct) {
      removeItem(nudgeRecommendation.originalProduct.id);
    }
    addItem(nudgeRecommendation.product);
    dispatch({ type: 'HIDE_NUDGE' });  
  };

  const handleAddAlternative = (product: Product) => {
    setSelectedAlternative(product);
    setShowAlternatives(false);
  };

  const confirmAddAlternative = () => {
    if (selectedAlternative) {
      if (nudgeRecommendation.originalProduct) {
        removeItem(nudgeRecommendation.originalProduct.id);
      }
      addItem(selectedAlternative);
      dispatch({ type: 'HIDE_NUDGE' });
    }
  };

  const handleDismiss = () => {
    dispatch({ type: 'HIDE_NUDGE' });
  };

  // 💡 Microcopy generators for persuasive CTAs
  const getAddCtaText = () => {
    if (isProteinNudge) return `Yes please! Add ${nudgeRecommendation.product.name.split(' ')[0]}`;
    if (isHealthyNudge) return `Love it! Add ${nudgeRecommendation.product.name.split(' ')[0]}`;
    return `Add ${nudgeRecommendation.product.name.split(' ')[0]} 🎉`;
  };

  const getSwapCtaText = () => {
    if (isProteinNudge) return `Upgrade to ${nudgeRecommendation.product.name.split(' ')[0]} 💪`;
    if (isHealthyNudge) return `Treat yourself — swap to ${nudgeRecommendation.product.name.split(' ')[0]} 🌿`;
    return `Swap to ${nudgeRecommendation.product.name.split(' ')[0]} ✨`;
  };

  return (
    <>
      {/* Backdrop — softer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        exit={{ opacity: 0 }}
        onClick={handleDismiss}
        className="fixed inset-0 bg-gradient-to-b from-black/5 to-black/10 z-40 backdrop-blur-sm"
      />

      {/* Bottom Sheet — rounded, inviting, with gentle shadow */}
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 35, stiffness: 350, duration: 0.6 }}
        className="fixed bottom-0 left-0 right-0 bg-gradient-to-b from-card to-background rounded-t-[2rem] shadow-2xl z-50 max-w-md mx-auto max-h-[85vh] overflow-y-auto border-t border-border/30"
      >
        {/* Handle */}
        <div className="flex justify-center pt-4 pb-2 sticky top-0 bg-gradient-to-b from-card to-transparent z-10">
          <div className="w-14 h-1.5 bg-border/40 rounded-full" />
        </div>

        <div className="p-6 space-y-5">
          {/* Header — Sparkle + Friendly Tone */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                  isNutAllergyNudge 
                    ? 'bg-red-50 border border-red-200' 
                    : isProteinNudge 
                      ? 'bg-blue-50 border border-blue-200' 
                      : isHealthyNudge
                        ? 'bg-green-50 border border-green-200'
                        : 'bg-amber-50 border border-amber-200'
                }`}
              >
                {isNutAllergyNudge ? (
                  <Heart className="w-5 h-5 text-red-500" />
                ) : isProteinNudge ? (
                  <Star className="w-5 h-5 text-blue-500 fill-blue-500" />
                ) : isHealthyNudge ? (
                  <Leaf className="w-5 h-5 text-green-500" />
                ) : (
                  <Sparkle className="w-5 h-5 text-amber-500" />
                )}
              </motion.div>
              <div>
                <h3 className="font-extrabold text-xl text-foreground leading-tight">
                  {isNutAllergyNudge 
                    ? 'Safety First ❤️' 
                    : isProteinNudge 
                      ? 'Power Up Your Day 💪' 
                      : isHealthyNudge
                        ? 'Feel Amazing 🌿'
                        : 'You Might Love This ✨'}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 font-medium">
                  {isNutAllergyNudge 
                    ? 'We’ve got you covered' 
                    : isProteinNudge 
                      ? 'Perfect fitness pairing'
                      : isHealthyNudge
                        ? 'Nourish your body'
                        : 'Handpicked for you'}
                </p>
              </div>
            </div>
            <Button
              onClick={handleDismiss}
              variant="ghost"
              size="icon"
              className="w-9 h-9 p-0 rounded-full hover:bg-background/80 transition-all duration-200"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>

          {/* Main Content */}
          <div className="space-y-5">
            {showAlternatives ? (
              <div className="space-y-4">
                <div className="text-center">
                  <h4 className="font-bold text-lg text-foreground mb-1">Pick Your Perfect Swap</h4>
                  <p className="text-sm text-muted-foreground">All nut-free, all delicious</p>
                </div>
                {alternatives.map((product) => (
                  <motion.div 
                    key={product.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAddAlternative(product)}
                    className="flex items-center gap-4 p-4 bg-accent/30 hover:bg-accent/50 rounded-2xl border border-border/50 hover:border-primary/80 transition-all duration-200 cursor-pointer group"
                  >
                    <div className="w-14 h-14 bg-secondary/80 rounded-xl flex items-center justify-center flex-shrink-0">
                      <div className="text-xl">🌟</div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {product.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-lg font-bold text-primary">£{product.price.toFixed(2)}</span>
                        {product.isHealthy && <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">Healthy Pick</span>}
                        {product.isHighProtein && <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">High Protein</span>}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </motion.div>
                ))}
                <Button
                  onClick={() => setShowAlternatives(false)}
                  variant="outline"
                  className="w-full mt-2 border-dashed"
                >
                  ← Back to Original Suggestion
                </Button>
              </div>
            ) : selectedAlternative ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-primary/5 to-blue-50 rounded-2xl p-5 space-y-4 border border-primary/20">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-secondary rounded-xl flex items-center justify-center flex-shrink-0">
                      <Gift className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-foreground">{selectedAlternative.name}</h4>
                      <p className="text-lg font-bold text-primary">£{selectedAlternative.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="bg-white/60 rounded-xl p-4">
                    <p className="text-sm text-foreground font-medium text-center">
                      ✨ Ready to add this feel-good pick to your basket?
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <Button
                    onClick={confirmAddAlternative}
                    className="w-full tap-target bg-gradient-to-r from-primary to-blue-600 text-primary-foreground font-bold text-lg py-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300"
                    size="lg"
                  >
                    <Check className="w-5 h-5 mr-2" />
                    Yes, Add to Basket!
                  </Button>
                  <Button
                    onClick={() => setShowAlternatives(true)}
                    variant="outline"
                    className="w-full border-dashed py-6 text-muted-foreground hover:text-foreground"
                    size="lg"
                  >
                    ← Browse Other Options
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Nut Warning — Only for allergy nudges, softened */}
                {isNutAllergyNudge && (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Heart className="w-5 h-5 text-red-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-red-700">Gentle Reminder</h4>
                        <p className="text-sm text-red-600 mt-1">
                          This item contains nuts — but don’t worry, we found safer (and delicious!) swaps just for you.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Main Nudge Reason — Benefit-focused */}
                <div className={`rounded-2xl p-5 space-y-4 ${
                  isNutAllergyNudge 
                    ? 'bg-gradient-to-r from-red-50 to-pink-50 border border-red-200' 
                    : isProteinNudge 
                      ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200' 
                      : isHealthyNudge
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200'
                        : 'bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center flex-shrink-0">
                      {isNutAllergyNudge ? (
                        <Heart className="w-4 h-4 text-red-500" />
                      ) : isProteinNudge ? (
                        <Star className="w-4 h-4 text-blue-500" />
                      ) : isHealthyNudge ? (
                        <Leaf className="w-4 h-4 text-green-500" />
                      ) : (
                        <Sparkle className="w-4 h-4 text-amber-500" />
                      )}
                    </div>
                    <p className="text-foreground font-medium leading-relaxed">
                      {nudgeRecommendation.reason}
                    </p>
                  </div>

                  {isNutAllergyNudge && alternatives.length > 0 && (
                    <Button
                      onClick={() => setShowAlternatives(true)}
                      variant="secondary"
                      className="w-full mt-2 bg-white hover:bg-gray-50 text-red-600 border border-red-200 font-medium"
                    >
                      👉 See My Nut-Free Picks
                    </Button>
                  )}
                </div>

                {/* Action Buttons — Inviting & Benefit-Driven */}
                <div className="space-y-3">
                  {nudgeRecommendation.type === 'add' ? (
                    <>
                      <Button
                        onClick={handleAdd}
                        className="w-full tap-target bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-700 text-primary-foreground font-bold text-lg py-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200"
                        size="lg"
                      >
                        <Plus className="w-5 h-5 mr-2" />
                        {getAddCtaText()}
                      </Button>
                      <Button
                        onClick={handleDismiss}
                        variant="ghost"
                        className="w-full text-muted-foreground hover:text-foreground font-medium py-6"
                      >
                        Maybe Later 😊
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        onClick={handleAdd}
                        className="w-full tap-target bg-gradient-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-700 text-primary-foreground font-bold text-lg py-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200"
                        size="lg"
                      >
                        <Repeat className="w-5 h-5 mr-2" />
                        {getSwapCtaText()}
                      </Button>
                      <Button
                        onClick={handleDismiss}
                        variant="outline"
                        className="w-full border-dashed text-muted-foreground hover:text-foreground font-medium py-6"
                      >
                        Keep Original — No Worries!
                      </Button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
};

// 🍃 Leaf icon for healthy nudges
const Leaf = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 20A7 7 0 0 1 11 6 7 7 0 0 0 6.5 13.5 7 7 0 0 0 13 20Z"></path>
    <path d="M12.5 8.5a2.5 2.5 0 0 0-2.5-2.5 2.5 2.5 0 0 0-2.5 2.5 2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0 2.5-2.5z"></path>
    <path d="M19 15.5a3.5 3.5 0 0 0-3.5-3.5 3.5 3.5 0 0 0-3.5 3.5 3.5 3.5 0 0 0 3.5 3.5 3.5 3.5 0 0 0 3.5-3.5z"></path>
  </svg>
);

export default NudgeCard;