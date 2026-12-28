# SolaX FVE karta pro Home Assistant

Vlastní Lovelace karta pro přehled fotovoltaiky SolaX: střídač, fáze L1–L3, baterie, technická místnost.

![Náhled karty](https://raw.githubusercontent.com/GeroComp/Dashboard-card-for-Solax-PV-system/main/preview.png)

*Náhled s ukázkovými hodnotami.*

## Funkce

- Celá karta se škáluje společně, takže se prvky na různých displejích nerozjíždějí.
- Vizuální editor: vlastní entity, skrývání částí karty, omezení šířky, velikost odznaků, vlastní položky s barevnými prahy.
- Barvy podle stavu střídače, režimu, nabití baterie a kouřového senzoru.
- Klepnutím na hodnotu se otevře detail, klepnutím na ventilátor se **rovnou přepne** chlazení.
- Baterie: nabíjení zeleně se šipkou dolů (kladný výkon), vybíjení červeně se šipkou nahoru (záporný výkon). Text lze skrýt, zobrazit s pozadím i bez a umístit kolem odznaku.
- Po najetí myší na hodnotu nebo odznak se u kurzoru zobrazí její název; nápovědu lze v editoru vypnout.
- Nepotřebuje `card-mod`.

## Instalace přes HACS (doporučeno)

Vyžaduje nainstalovaný [HACS](https://hacs.xyz).

1. Otevřete **HACS → ⋮ → Vlastní repozitáře**.
2. Vložte `https://github.com/GeroComp/Dashboard-card-for-Solax-PV-system`, typ **Dashboard**, a potvrďte.
3. Vyhledejte **SolaX FVE karta** a klikněte na **Stáhnout**.
4. Obnovte prohlížeč (Ctrl+F5) a přidejte kartu **SolaX FVE**:

```yaml
type: custom:solax-card
```

HACS přidá zdroj karty sám a bude nabízet aktualizace.

**Přecházíte z ruční instalace?** Nejdřív v *Nastavení → Ovládací panely → ⋮ → Zdroje* odstraňte starý zdroj `/local/solax-card...`, jinak se bude dál načítat stará verze. Nastavení karty zůstane. Pokud v YAML karty zůstal řádek `image: /local/FVE_solax2.png`, smažte ho, nebo obrázek ve `www` ponechte.

## Ruční instalace

1. Zkopírujte oba soubory ze složky `dist` do `/config/www/`.
2. Přidejte zdroj `/local/Dashboard-card-for-Solax-PV-system.js` jako **modul JavaScript**.
3. Obnovte stránku (Ctrl+F5).

## Entity

Názvy entit se liší podle použité integrace. Upravíte je v editoru v části *Entity vestavěných položek*, nebo v YAML:

| Klíč | Význam | Výchozí entita |
|---|---|---|
| `state` | Stav střídače | `sensor.solax_state` |
| `sn` | Sériové číslo | `sensor.solax_inverter_sn` |
| `type` | Typ střídače | `sensor.solax_type` |
| `firmware` | Firmware | `sensor.solax_firmware` |
| `mode` | Režim | `sensor.solax_mode` |
| `ac_power` | Výkon střídače | `sensor.solax_ac_power` |
| `temp_inverter` | Teplota střídače | `sensor.solax_inverter_temperature` |
| `temp_inner` | Vnitřní teplota střídače | `sensor.solax_inverter_temperature_inner` |
| `room_temp` | Teplota v místnosti | `sensor.technicka_mistnost_fve_temperature` |
| `room_hum` | Vlhkost v místnosti | `sensor.technicka_mistnost_fve_humidity` |
| `p1` | Výkon L1 | `sensor.solax_acp1` |
| `p2` | Výkon L2 | `sensor.solax_acp2` |
| `p3` | Výkon L3 | `sensor.solax_acp3` |
| `u1` | Napětí L1 | `sensor.solax_acu1` |
| `u2` | Napětí L2 | `sensor.solax_acu2` |
| `u3` | Napětí L3 | `sensor.solax_acu3` |
| `i1` | Proud L1 | `sensor.solax_aci1` |
| `i2` | Proud L2 | `sensor.solax_aci2` |
| `i3` | Proud L3 | `sensor.solax_aci3` |
| `bat_power` | Výkon baterie | `sensor.solax_battery_power` |
| `bat_soc` | Nabití baterie (SoC) | `sensor.solax_battery_soc` |
| `bat_temp` | Teplota baterie | `sensor.solax_battery_temperature` |
| `bat_total` | Celkem nabito | `sensor.solax_battery_in_total` |
| `bat_remain` | Zbývající kapacita | `sensor.solax_battery_remain` |
| `smoke` | Kouřový senzor | `binary_sensor.x_sense_kourovy_senzor_fve_kour` |
| `fan` | Chlazení (spínač) | `switch.chlazeni_stridace_solax` |
| `pv` | Výkon panelů (volitelné) | — |
| `grid` | Výkon sítě (volitelné) | — |
| `load` | Spotřeba domu (volitelné) | — |

## Příklad konfigurace

```yaml
type: custom:solax-card
# image: /local/moje_pozadi.png   # jen pro vlastní pozadí
show_tooltips: true     # název položky po najetí myší
width: 600              # největší šířka v px, 0 = celá dostupná
badge_size: 100         # velikost kulatých odznaků v % (70–140)
show_flow_text: true    # text Nabíjení / Vybíjení u výkonu baterie
flow_background: true   # false = text bez pozadí
flow_position: pod      # pod, nad, vlevo, vpravo
flow_dx: 0              # doladění vodorovně (-100 až 100)
flow_dy: 0              # doladění svisle (-100 až 100)
hidden: [smoke]         # room, info, power, phases, temps, smoke, fan, mode, battery
entities:
  pv: sensor.vykon_panelu
  grid: sensor.vykon_site
  load: sensor.spotreba_domu
items:
  - entity: sensor.vyroba_dnes
    name: Dnes
    shape: box          # box (obdélník) nebo kolecko (odznak)
    x: 72               # 0–500
    y: 540              # 0–578
    color: bila         # bila, zelena, oranzova, cervena, modra, tyrkysova
    limit1: 10
    color1: zelena
    text_size: 100        # velikost textu v %
    icon: mdi:solar-power
    icon_size: 100        # velikost ikony v %
    icon_position: vlevo  # vlevo, vpravo, nad, pod
    icon_color: [255, 152, 0]   # nebo '#ff9800'
```

Názvy entit v příkladu nahraďte vlastními.

## Upozornění

Zobrazení kouřového senzoru na kartě nenahrazuje hlásič ani automatizaci s upozorněním.

Ikony pocházejí z [Material Design Icons](https://github.com/Templarian/MaterialDesign) (Apache 2.0).

## Licence

Apache 2.0, viz [LICENSE](LICENSE).
