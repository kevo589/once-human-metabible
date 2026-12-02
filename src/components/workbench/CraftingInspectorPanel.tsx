import { ArrowLeftRight, ChevronDown, ClipboardCheck, Crosshair, Hammer, Info, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { ArmorSet, Weapon } from '../../types/game';
import {
  ROMAN_TIERS,
  computeArmorCraft,
  computeWeaponCraft,
  normalizeArmorSlotKey,
  type CraftTier,
  type QueuedCraftItem,
} from '../../utils/craftingEngine';
import { MaterialIconGlyph, MATERIAL_RARITY_BORDER, StarRatingDisplay, inferMaterialVisual } from './MaterialVisuals';

interface CraftingInspectorPanelProps {
  mode: 'weapon' | 'armor';
  selectedArmor: ArmorSet | null;
  selectedWeapon: Weapon | null;
  tier: CraftTier;
  onChangeTier: (tier: CraftTier) => void;
  stars: number;
  onChangeStars: (stars: number) => void;
  selectedHideId: string;
  selectedGeneFabricId: string;
  onOpenHidePicker: () => void;
  onOpenGeneFabricPicker: () => void;
  inventoryMode: boolean;
  inventoryOwned: Record<string, number>;
  onUpdateOwned: (matName: string, val: number) => void;
  onAddToQueue: (item: Omit<QueuedCraftItem, 'queueId'>) => void;
  onSaveToBuild: (summaryText: string, weapon?: Weapon) => void;
  onSimulateWeapon?: (weapon: Weapon) => void;
  isMobileSheet?: boolean;
  onCloseMobileSheet?: () => void;
}

const TIERS: CraftTier[] = [1, 2, 3, 4, 5];

export function CraftingInspectorPanel({
  mode,
  selectedArmor,
  selectedWeapon,
  tier,
  onChangeTier,
  stars,
  onChangeStars,
  selectedHideId,
  selectedGeneFabricId,
  onOpenHidePicker,
  onOpenGeneFabricPicker,
  inventoryMode,
  inventoryOwned,
  onUpdateOwned,
  onAddToQueue,
  onSaveToBuild,
  onSimulateWeapon,
  isMobileSheet = false,
  onCloseMobileSheet,
}: CraftingInspectorPanelProps) {
  const [setBonusOpen, setSetBonusOpen] = useState(false);
  const [inspectedMat, setInspectedMat] = useState<string | null>(null);

  if (mode === 'armor' && !selectedArmor) {
    return (
      <div className="flex h-full items-center justify-center rounded-md border-2 border-sign-seam bg-sign-panel p-6 text-[13px] text-sign-mute">
        Select an armor blueprint to configure Tier &amp; Materials.
      </div>
    );
  }
  if (mode === 'weapon' && !selectedWeapon) {
    return (
      <div className="flex h-full items-center justify-center rounded-md border-2 border-sign-seam bg-sign-panel p-6 text-[13px] text-sign-mute">
        Select a weapon blueprint to configure Tier &amp; Materials.
      </div>
    );
  }

  const armorCraft =
    mode === 'armor' && selectedArmor
      ? computeArmorCraft(selectedArmor, tier, stars, selectedHideId, selectedGeneFabricId)
      : null;

  const weaponCraft =
    mode === 'weapon' && selectedWeapon
      ? computeWeaponCraft(selectedWeapon, tier, stars)
      : null;

  const activeName = mode === 'armor' ? selectedArmor!.name : selectedWeapon!.name;
  const activeSubtitle =
    mode === 'armor'
      ? selectedArmor!.setName || `${selectedArmor!.slot} Key Blueprint`
      : `${selectedWeapon!.archetype} · ${selectedWeapon!.element}`;
  const slotKey = mode === 'armor' && selectedArmor ? normalizeArmorSlotKey(selectedArmor.slot) : null;

  const materials = armorCraft ? armorCraft.materials : weaponCraft!.materials;
  const workbench = armorCraft ? armorCraft.workbench : weaponCraft!.workbench;
  const elCost = armorCraft ? armorCraft.elCost : weaponCraft!.elCost;

  const handleQueue = () => {
    if (mode === 'armor' && selectedArmor && armorCraft) {
      onAddToQueue({
        kind: 'armor',
        itemId: selectedArmor.id,
        name: selectedArmor.name,
        rarity: selectedArmor.rarity,
        slotOrCategory: selectedArmor.slot,
        imageUrl: selectedArmor.imageUrl,
        tier,
        stars,
        hideId: armorCraft.selectedHide.id,
        hideName: armorCraft.selectedHide.name,
        geneFabricId: armorCraft.supportsGeneFabric ? armorCraft.selectedGeneFabric.id : undefined,
        geneFabricName:
          armorCraft.supportsGeneFabric && armorCraft.selectedGeneFabric.id !== 'none'
            ? armorCraft.selectedGeneFabric.name
            : undefined,
        elCost: armorCraft.elCost,
        materials: armorCraft.materials,
        workbench: armorCraft.workbench,
      });
    } else if (mode === 'weapon' && selectedWeapon && weaponCraft) {
      onAddToQueue({
        kind: 'weapon',
        itemId: selectedWeapon.id,
        name: selectedWeapon.name,
        rarity: selectedWeapon.rarity,
        slotOrCategory: selectedWeapon.category,
        imageUrl: selectedWeapon.imageUrl,
        tier,
        stars,
        elCost: weaponCraft.elCost,
        materials: weaponCraft.materials,
        workbench: weaponCraft.workbench,
      });
    }
  };

  const handleSaveBuild = () => {
    if (mode === 'armor' && selectedArmor && armorCraft) {
      const perk = slotKey ? armorCraft.selectedHide.effects[slotKey] : '';
      onSaveToBuild(
        `[Tier ${ROMAN_TIERS[tier]} · ${stars}★] ${selectedArmor.name} | Hide: ${armorCraft.selectedHide.name} (${perk})${
          armorCraft.supportsGeneFabric && armorCraft.selectedGeneFabric.id !== 'none'
            ? ` | Fabric: ${armorCraft.selectedGeneFabric.name}`
            : ''
        }`,
      );
    } else if (mode === 'weapon' && selectedWeapon && weaponCraft) {
      onSaveToBuild(
        `[Tier ${ROMAN_TIERS[tier]} · ${stars}★] ${selectedWeapon.name} (${selectedWeapon.archetype}) · ATK ${weaponCraft.baseDamage} +${weaponCraft.bonusDamage}`,
        selectedWeapon,
      );
    }
  };

  const readyCount = materials.filter((m) => (inventoryOwned[m.name] ?? 0) >= m.qty).length;

  return (
    <aside
      className={`flex flex-col overflow-hidden rounded-2xl border border-sign-seam bg-sign-black text-sign-white shadow-sm ${
        isMobileSheet ? 'max-h-[84dvh] w-full rounded-t-3xl' : 'h-full w-full'
      }`}
    >
      {/* Unified Sleek Header Band */}
      <div className="flex items-start justify-between gap-2 bg-sleek-primary px-4 py-3.5 text-sleek-on-primary">
        <div className="min-w-0">
          <div className="truncate font-display text-[18px] font-bold leading-tight tracking-[-0.015em]">
            {activeName}
          </div>
          <div className="mt-0.5 truncate text-[12px] font-medium opacity-85">
            Tier {ROMAN_TIERS[tier]} · {stars}★ · {activeSubtitle}
          </div>
        </div>
        {isMobileSheet && onCloseMobileSheet && (
          <button
            type="button"
            onClick={onCloseMobileSheet}
            className="rounded-full bg-black/15 p-1.5 text-sleek-on-primary hover:bg-black/25"
            aria-label="Close workbench inspector"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* 1. Tier Selector Dropdown */}
      <div className="border-b border-sign-seam bg-sign-panel p-3">
        <div className="relative">
          <select
            value={tier}
            onChange={(e) => onChangeTier(Number(e.target.value) as CraftTier)}
            aria-label="Select crafting tier"
            className="w-full appearance-none rounded-md border-2 border-line-workbench bg-sign-black px-3.5 py-2 pr-9 text-xs font-bold tracking-[0.14em] text-sign-white outline-none transition hover:border-sign-white"
          >
            {TIERS.map((t) => (
              <option key={t} value={t} className="bg-sign-black text-sign-white">
                TIER {ROMAN_TIERS[t]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-line-workbench" />
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
        {/* 2. Blueprint Header & Interactive 1★–6★ Rating */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold tracking-wide text-sign-white">{activeName} B.P.</h2>
              <button
                type="button"
                onClick={() => setSetBonusOpen((v) => !v)}
                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-sleek-primary hover:underline"
              >
                <span>{activeSubtitle}</span>
                <Info className="h-3 w-3" />
              </button>
            </div>
            <span className="rounded-full border border-sign-seam bg-sign-panel px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sign-mute">
              {mode === 'armor' ? selectedArmor!.rarity : selectedWeapon!.rarity}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-xl border border-sign-seam bg-sign-panel px-3 py-1.5">
            <StarRatingDisplay
              stars={stars}
              interactive
              onSelect={onChangeStars}
              size="md"
            />
            <span className="font-mono text-[10.5px] font-semibold text-sleek-primary">
              {stars}★ (+{(stars - 1) * 5}% Stats)
            </span>
          </div>

          {setBonusOpen && (
            <div className="mt-2 space-y-1.5 rounded-xl border border-sleek-primary/30 bg-sign-panel p-2.5 text-[11px] text-sign-mute">
              {mode === 'armor' && selectedArmor ? (
                <>
                  {selectedArmor.onePieceBonus && (
                    <div><strong className="text-sign-white">1pc:</strong> {selectedArmor.onePieceBonus}</div>
                  )}
                  {selectedArmor.twoPieceBonus && (
                    <div><strong className="text-sign-white">2pc:</strong> {selectedArmor.twoPieceBonus}</div>
                  )}
                  {selectedArmor.threePieceBonus && (
                    <div><strong className="text-sign-white">3pc:</strong> {selectedArmor.threePieceBonus}</div>
                  )}
                  {selectedArmor.fourPieceBonus && (
                    <div><strong className="text-sign-white">4pc:</strong> {selectedArmor.fourPieceBonus}</div>
                  )}
                  {!selectedArmor.onePieceBonus && <div>{selectedArmor.effectSummary}</div>}
                </>
              ) : (
                <div>
                  <strong className="text-sign-white">{selectedWeapon!.archetype}:</strong>{' '}
                  {selectedWeapon!.trait}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Basic Stats Block */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-sign-mute">
            <span className="h-3 w-0.5 rounded-full bg-sleek-primary" />
            <span>Basic Stats</span>
          </div>

          {mode === 'armor' && armorCraft && slotKey && (
            <>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-sign-seam bg-sign-panel p-2.5">
                  <div className="text-[10px] font-medium text-sign-dim">HP</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-sign-white">
                    {armorCraft.baseHp}
                  </div>
                  {armorCraft.bonusHp > 0 && (
                    <div className="font-mono text-[10px] font-semibold text-sleek-primary">
                      +{armorCraft.bonusHp}↑
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-sign-seam bg-sign-panel p-2.5">
                  <div className="text-[10px] font-medium text-sign-dim">Pollution Res</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-sign-white">
                    {armorCraft.basePollutionResist}
                  </div>
                </div>
                <div className="rounded-xl border border-sign-seam bg-sign-panel p-2.5">
                  <div className="text-[10px] font-medium text-sign-dim">Psi Intensity</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-sign-white">
                    {armorCraft.basePsiIntensity}
                  </div>
                  {armorCraft.bonusPsiIntensity > 0 && (
                    <div className="font-mono text-[10px] font-semibold text-sleek-primary">
                      +{armorCraft.bonusPsiIntensity}↑
                    </div>
                  )}
                </div>
              </div>

              {/* Active Hide / Wool & Gene Fabric Perk Pill */}
              <div className="space-y-1 rounded-xl border border-sleek-primary/30 bg-sleek-primary-tint px-3 py-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sleek-primary">{armorCraft.selectedHide.name}</span>
                  <span className="text-[10px] font-semibold uppercase text-sleek-on-primary-tint/70">{selectedArmor!.slot}</span>
                </div>
                <div className="font-medium text-sleek-on-primary-tint">{armorCraft.selectedHide.effects[slotKey]}</div>
                {armorCraft.supportsGeneFabric && armorCraft.selectedGeneFabric.id !== 'none' && (
                  <div className="border-t border-sleek-primary/20 pt-1 text-sleek-secondary">
                    <strong>{armorCraft.selectedGeneFabric.name}:</strong>{' '}
                    {armorCraft.selectedGeneFabric.effect}
                    {slotKey === 'top' && armorCraft.selectedGeneFabric.topBonus
                      ? ` · ${armorCraft.selectedGeneFabric.topBonus}`
                      : ''}
                  </div>
                )}
              </div>
            </>
          )}

          {mode === 'weapon' && selectedWeapon && weaponCraft && (
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-sign-seam bg-sign-panel p-2.5">
                <div className="text-[10px] font-medium text-sign-dim">ATK / DMG</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-sign-white">
                  {weaponCraft.baseDamage}
                </div>
                {weaponCraft.bonusDamage > 0 && (
                  <div className="font-mono text-[10px] font-semibold text-sleek-primary">
                    +{weaponCraft.bonusDamage}↑
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-sign-seam bg-sign-panel p-2.5">
                <div className="text-[10px] font-medium text-sign-dim">Fire Rate</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-sign-white">
                  {selectedWeapon.fireRateRpm}
                </div>
                <div className="text-[10px] text-sign-dim">RPM</div>
              </div>
              <div className="rounded-xl border border-sign-seam bg-sign-panel p-2.5">
                <div className="text-[10px] font-medium text-sign-dim">Mag Cap</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-sign-white">
                  {selectedWeapon.magSize}
                </div>
              </div>
              <div className="rounded-xl border border-sign-seam bg-sign-panel p-2">
                <div className="text-[10px] font-medium text-sign-dim">Crit Rate</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-sign-white">
                  {Math.round(selectedWeapon.critRate * 100)}%
                </div>
              </div>
              <div className="rounded-xl border border-sign-seam bg-sign-panel p-2">
                <div className="text-[10px] font-medium text-sign-dim">Weakspot</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-sign-white">
                  +{Math.round(selectedWeapon.weakspotDamage * 100)}%
                </div>
              </div>
              <div className="rounded-xl border border-sign-seam bg-sign-panel p-2">
                <div className="text-[10px] font-medium text-sign-dim">Keyword</div>
                <div className="mt-0.5 truncate text-[11px] font-semibold text-sleek-primary">
                  {selectedWeapon.archetype}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Workbench Requirement Line */}
        <div className="flex items-center justify-between rounded-md border border-sign-seam bg-sign-panel px-3 py-2 text-[12px]">
          <span className="flex items-center gap-1.5 text-sign-mute">
            <Hammer className="h-3.5 w-3.5 text-line-workbench" />
            Required Bench
          </span>
          <span className="font-semibold text-sign-white">{workbench}</span>
        </div>

        {/* Visual Craft Readiness Meter (when Inventory Mode is ON) */}
        {inventoryMode && materials.length > 0 && (
          <div className="space-y-2 rounded-md border border-sign-seam bg-sign-panel p-3">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.08em]">
              <span className="text-sign-mute">Craft Readiness</span>
              <span className={readyCount === materials.length ? 'text-line-map' : 'text-line-workbench'}>
                {readyCount} of {materials.length} Ready
              </span>
            </div>
            <div className="space-y-1.5">
              {materials.map((mat) => {
                const owned = inventoryOwned[mat.name] ?? 0;
                const pct = Math.min(100, Math.round((owned / Math.max(1, mat.qty)) * 100));
                const ok = owned >= mat.qty;
                return (
                  <div key={`ready-${mat.name}-${mat.kind ?? 'base'}`} className="space-y-0.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="truncate font-medium text-sign-white">{mat.name}</span>
                      <span className={`font-mono font-bold ${ok ? 'text-line-map' : 'text-line-workbench'}`}>
                        {owned}/{mat.qty} {ok ? '✓' : ''}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-sign-raised">
                      <div
                        className={`h-full rounded-sm ${ok ? 'bg-line-map' : 'bg-line-workbench'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Crafting Materials Square Tiles (64x64) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-sign-mute">
              <span className="h-3 w-0.5 bg-line-workbench" />
              <span>Crafting Materials</span>
            </div>
            {armorCraft?.supportsGeneFabric && (
              <button
                type="button"
                onClick={onOpenGeneFabricPicker}
                className="inline-flex items-center gap-1 rounded-md border border-line-workbench bg-sign-panel px-2 py-0.5 text-[10px] font-semibold text-sign-white hover:bg-sign-raised"
              >
                <Sparkles className="h-3 w-3 text-line-workbench" />
                {armorCraft.selectedGeneFabric.id === 'none'
                  ? '+ Gene Fabric'
                  : '⇄ Gene Fabric'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {materials.map((mat) => {
              const vis = inferMaterialVisual(mat.name);
              const isHide = mat.kind === 'hide';
              const isGene = mat.kind === 'gene_fabric';
              const owned = inventoryOwned[mat.name] ?? 0;
              const short = inventoryMode && owned < mat.qty;

              return (
                <button
                  key={`${mat.name}-${mat.kind ?? 'base'}`}
                  type="button"
                  onClick={() => {
                    if (isHide) onOpenHidePicker();
                    else if (isGene) onOpenGeneFabricPicker();
                    else setInspectedMat((cur) => (cur === mat.name ? null : mat.name));
                  }}
                  title={`${mat.name} — ${vis.source}`}
                  className={`group relative flex h-16 w-16 flex-col items-center justify-center rounded-lg border transition hover:scale-[1.03] ${
                    MATERIAL_RARITY_BORDER[vis.rarity]
                  } ${isHide || isGene ? 'ring-1 ring-[#3ee6c5]/50' : ''}`}
                >
                  {(isHide || isGene) && (
                    <span className="absolute -top-2 left-1/2 flex -translate-x-1/2 items-center gap-0.5 whitespace-nowrap rounded bg-[#3ee6c5] px-1.5 py-0.5 text-[9px] font-bold text-[#091214] shadow">
                      <ArrowLeftRight className="h-2.5 w-2.5" /> Change
                    </span>
                  )}

                  <MaterialIconGlyph name={mat.name} accent={vis.accent} className="h-9 w-9" />

                  <span
                    className={`mt-0.5 font-mono text-[10px] font-bold leading-none ${
                      short ? 'text-rose-400' : inventoryMode ? 'text-[#3ee6c5]' : 'text-white'
                    }`}
                  >
                    {inventoryMode ? `${owned}/${mat.qty}` : `×${mat.qty}`}
                  </span>
                </button>
              );
            })}
          </div>

          {inspectedMat && (
            <div className="rounded-lg border border-white/[0.08] bg-[#0f1417] p-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <MaterialIconGlyph
                    name={inspectedMat}
                    accent={inferMaterialVisual(inspectedMat).accent}
                    className="h-7 w-7"
                  />
                  <span className="truncate font-semibold text-white">{inspectedMat}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedMat(null)}
                  className="text-slate-500 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
              <div className="mt-0.5 text-[10px] text-slate-400">
                Source: {inferMaterialVisual(inspectedMat).source}
              </div>
              {inventoryMode && (
                <div className="mt-2 flex items-center gap-2 border-t border-white/[0.06] pt-2">
                  <span className="text-[10px] text-slate-300">Owned Qty:</span>
                  <input
                    type="number"
                    min={0}
                    value={inventoryOwned[inspectedMat] ?? 0}
                    onChange={(e) =>
                      onUpdateOwned(inspectedMat, Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-20 rounded border border-white/[0.12] bg-[#141a1e] px-2 py-0.5 font-mono text-xs text-white outline-none focus:border-[#3ee6c5]"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 6. Price & Action Footer */}
      <div className="space-y-2.5 border-t border-sign-seam bg-sign-panel p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-sign-mute">Price</span>
          <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-line-workbench">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-line-workbench text-[9px]">
              EL
            </span>
            <span>{elCost.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveBuild}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 border-sign-seam bg-sign-black text-sign-mute transition-colors hover:border-sign-white hover:text-sign-white"
            title="Copy craft summary"
            aria-label="Copy craft summary"
          >
            <ClipboardCheck className="h-4 w-4" />
          </button>

          {mode === 'weapon' && selectedWeapon && onSimulateWeapon && (
            <button
              type="button"
              onClick={() => onSimulateWeapon(selectedWeapon)}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md border-2 border-sign-seam bg-sign-black px-2.5 text-[12px] font-semibold text-sign-mute transition-colors hover:border-sign-white hover:text-sign-white"
              title="Open in DPS Calculator"
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">DPS</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleQueue}
            className="flex h-10 flex-1 items-center justify-center rounded-md border-2 border-sign-white bg-sign-black px-3 text-[13px] font-bold uppercase tracking-[0.06em] text-sign-white transition-colors hover:bg-sign-white hover:text-sign-black"
          >
            + Add to Craft Queue
          </button>
        </div>
      </div>
    </aside>
  );
}
