# Speed – modèle de coût Firebase (Blaze) par mois. Hypothèses explicites, prix officiels relevés le 08/12/2026.
R_READ, R_WRITE, R_DEL = 0.03/1e5, 0.09/1e5, 0.01/1e5          # $ par opération (région simple)
FREE_R, FREE_W, FREE_D = 50_000, 20_000, 20_000                 # par jour
STORE_GB, FREE_GB = 0.15, 1                                      # $/GiB-mois (≈0.000205479 $/GiB-heure)
EGRESS, FREE_EG = 0.12, 10                                       # $/GiB au-delà de 10 GiB/mois
SMS_SY = 0.40                                                    # $ par SMS vers la Syrie (10 SMS/jour gratuits)
FN_INV, FN_FREE = 0.40/1e6, 2_000_000
D = 30
def scen(U, opt):
    drivers = max(20, round(U*0.05)); restos = max(15, round(U*0.015)); clients = U - drivers - restos
    dau = clients*0.25; orders = U*0.05                 # commandes / jour
    opens = dau*2                                       # ouvertures de l'appli client / jour
    drv_online_h = 6; drv_conc = drivers*drv_online_h/16  # chauffeurs en ligne en même temps (16 h d'activité)
    cli_conc = opens*10/(16*60)                        # clients appli ouverte en même temps (10 min/visite)
    # --- écritures
    gps_int = 20 if not opt else 45                     # s entre 2 positions (optimisé : 45 s hors course, 20 s en course)
    gps_w = drivers*drv_online_h*3600/gps_int*0.6       # 60 % du temps en mouvement (> 100 m)
    order_w = orders*14                                 # commande, dispatch, offres, statuts, contacts, chat, note
    misc_w = U*0.3                                       # profils, tickets, réglages, heures de travail
    writes = gps_w + order_w + misc_w
    # --- lectures
    rv = restos if not opt else min(restos, 60)           # optimisé : seulement les restaurants ouverts de la zone (60 max)
    start = (rv + 6 + 10 + (0 if opt else drv_conc))   # au démarrage : restaurants, config, mes commandes, chauffeurs en ligne
    open_r = opens*start + drivers*2*(rv + 6 + 10 + (drv_conc if not opt else 0))
    listeners = (cli_conc + drv_conc + 1) if not opt else 1.5   # qui écoute « chauffeurs en ligne »
    gps_r = gps_w*listeners                               # chaque position renvoyée à chaque écouteur
    disp_r = orders*6*(drv_conc if not opt else min(drv_conc, 25))                           # commandes libres (status 0) vues par les chauffeurs en ligne
    rules_r = order_w*2                                   # get()/exists() dans les règles
    # --- ajouts décembre 2026 : Speed Pro, bannières, villes / maintenance, journal de flotte, Fleet, comptabilité
    spros = max(10, round(U*0.01)); jobs = U*0.004            # professionnels ; demandes de services / jour
    sp_opens = spros*0.5*3                                      # la moitié ouvre Speed Pro 3 fois / jour
    open_jobs = max(5, jobs*0.5)                                # demandes ouvertes en même temps (status 0, tous services)
    sp_r = sp_opens*(open_jobs + 20 + 8) + jobs*3*spros*0.05    # demandes ouvertes + mes travaux + config ; mises à jour vues par ~5 % des pros
    sp_w = jobs*(3*1.0 + 4)                                     # 3 devis / demande, choix, rendez-vous, début, fin, avis
    ban_r = opens*3 if opt else opens*3                         # bannières en ligne (3 en moyenne) à chaque ouverture
    cfg_r = (opens + drivers*2)*2                               # config/cities et config/maint (lus avec la config)
    rule_city = orders*1                                        # tarif de la ville lu par la règle à chaque commande
    fleets = max(2, round(U*0.001)); fleet_r = fleets*3*min(1500, orders*30*0.3/fleets) if opt else 0   # Speed Fleet : commandes de la flotte (cache local : ~1 relecture complète / jour / appareil)
    fleet_w = fleets*10                                         # journal d'activité, contrats, dépenses
    reads = open_r + gps_r + disp_r + rules_r + orders*20 + sp_r + ban_r + cfg_r + rule_city + fleet_r
    writes += sp_w + fleet_w
    br = dict(open=open_r, gps=gps_r, disp=disp_r, rules=rules_r, spro=sp_r, banners=ban_r, fleet=fleet_r)
    # --- facture
    r_cost = max(0, reads - FREE_R)*R_READ*D; w_cost = max(0, writes - FREE_W)*R_WRITE*D
    del_cost = 0
    gb = U*0.00002 + drivers*0.0015 + restos*0.0005 + orders*365*0.000004 + 0.1   # Go stockés après 1 an (photos chauffeurs 1,5 Mo, menus, commandes 4 Ko)
    s_cost = max(0, gb - FREE_GB)*STORE_GB
    eg = reads*D*2.5/1024/1024                           # 2,5 Ko moyens par lecture
    e_cost = max(0, eg - FREE_EG)*EGRESS
    return dict(U=U, drivers=drivers, restos=restos, orders=round(orders), reads_day=round(reads), writes_day=round(writes),
                reads=r_cost, writes=w_cost, storage=s_cost, egress=e_cost, gb=gb, eg=eg, firestore=r_cost+w_cost+s_cost+e_cost, br={k: round(v) for k, v in br.items()})
def extras(U):
    orders = U*0.05
    # Cloud Functions : ~6 déclenchements par commande (prix, points, parrainage, notification, clôture) + 1 par inscription + tâches planifiées
    inv = orders*6*D + U*0.02*D + 43_200 + 4_000
    fn = max(0, inv - FN_FREE)*FN_INV                      # calcul : 256 Mo × 0,3 s → largement dans le gratuit (360 000 Gio-s)
    gbs = inv*0.25*0.3; fn_cpu = max(0, inv*0.167*0.3 - 180_000)*0.000024 + max(0, gbs-360_000)*0.0000025
    infra = 0.10 + 0.10                                    # Artifact Registry (images ~1 Go) + Cloud Scheduler (>3 tâches)
    new = max(10, U*0.006)                                 # inscriptions / jour
    sms = max(0, new*1.3 - 10)*SMS_SY*D                    # 1,3 SMS par inscription (renvoi)
    loy = orders*2*D*R_WRITE + orders*D*1*R_READ           # points : 1 écriture solde + 1 historique
    ref = U*0.01*D*4*R_WRITE                               # parrainage : code, lien, récompense, historique
    plus = U*0.02*(3*R_WRITE+2*R_READ)                      # Speed Plus : renouvellement mensuel par abonné
    return dict(inv=round(inv), fn=fn+fn_cpu, infra=infra, sms=sms, new=new, loy=loy, ref=ref, plus=plus)
import json
out = []
for U in [1000, 5000, 10000, 50000, 100000]:
    a, b, x = scen(U, False), scen(U, True), extras(U)
    out.append(dict(cur=a, opt=b, x=x))
    print(U, '| cur reads/day', a['reads_day'], 'writes/day', a['writes_day'], f"fs ${a['firestore']:.2f}", '| opt reads/day', b['reads_day'], f"fs ${b['firestore']:.2f}",
          f"| fn ${x['fn']:.2f} infra ${x['infra']:.2f} sms ${x['sms']:.0f} (new/day {x['new']:.0f}) loy ${x['loy']:.2f} ref ${x['ref']:.2f} plus ${x['plus']:.3f} inv {x['inv']}",
          f"| egress cur {a['eg']:.1f}GB ${a['egress']:.2f} opt {b['eg']:.1f}GB ${b['egress']:.2f}", '\n   cur br', a['br'], '\n   opt br', b['br'], f"opt r ${b['reads']:.2f} w ${b['writes']:.2f} st ${b['storage']:.2f}")
json.dump(out, open('/home/claude/study/model.json','w'), indent=1)
