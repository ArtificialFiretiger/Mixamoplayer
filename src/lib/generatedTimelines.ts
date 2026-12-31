// Auto-generated from verified HuggingFace Mixamo animation_prompts.json entries
// 20 additional cinematic timelines per genre across 8 genres (160 timelines total)
export interface GeneratedTimelineSeed {
  id: string;
  name: string;
  category: string;
  description: string;
  rigMode: "mannequin" | "xbot" | "ybot" | "skeleton";
  cameraPathId: string;
  cameraLabel: string;
  clips: [filename: string, title: string][];
}

export const GENERATED_TIMELINE_SEEDS: GeneratedTimelineSeed[] = [
  {
    "id": "ex-action-01-rooftop-chase",
    "name": "Rooftop Chase",
    "category": "Action",
    "description": "High-tempo action sequence blending aim pistol into backward jump.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Aim_Pistol.fbx",
        "Aim Pistol"
      ],
      [
        "Back_Flip_To_Uppercut.fbx",
        "Back Flip To Uppercut"
      ],
      [
        "Backflip_2.fbx",
        "Backflip"
      ],
      [
        "Backward_Jump.fbx",
        "Backward Jump"
      ]
    ]
  },
  {
    "id": "ex-action-02-katana-storm",
    "name": "Katana Storm",
    "category": "Action",
    "description": "High-tempo action sequence blending crouched to sprinting into draw a great sword 1.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-diagonal-sweep",
    "cameraLabel": "Diagonal Drone Sweep",
    "clips": [
      [
        "Crouched_To_Sprinting.fbx",
        "Crouched To Sprinting"
      ],
      [
        "Dive_Roll_2.fbx",
        "Dive Roll"
      ],
      [
        "Draw_A_Great_Sword_1.fbx",
        "Draw A Great Sword 1"
      ]
    ]
  },
  {
    "id": "ex-action-03-iron-vanguard",
    "name": "Iron Vanguard",
    "category": "Action",
    "description": "High-tempo action sequence blending front twist flip into grab rifle from back.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Front_Twist_Flip.fbx",
        "Front Twist Flip"
      ],
      [
        "Grab_Rifle_And_Put_Back.fbx",
        "Grab Rifle And Put Back"
      ],
      [
        "Grab_Rifle_From_Back.fbx",
        "Grab Rifle From Back"
      ]
    ]
  },
  {
    "id": "ex-action-04-skyline-escape",
    "name": "Skyline Escape",
    "category": "Action",
    "description": "High-tempo action sequence blending grenade throw into idle to sprint.",
    "rigMode": "xbot",
    "cameraPathId": "helix-corkscrew-in",
    "cameraLabel": "Corkscrew Zoom In",
    "clips": [
      [
        "Grenade_Throw_2.fbx",
        "Grenade Throw"
      ],
      [
        "Idle_Crouching_Aiming.fbx",
        "Idle Crouching Aiming"
      ],
      [
        "Idle_To_Running.fbx",
        "Idle To Running"
      ],
      [
        "Idle_To_Sprint.fbx",
        "Idle To Sprint"
      ]
    ]
  },
  {
    "id": "ex-action-05-tactical-breach",
    "name": "Tactical Breach",
    "category": "Action",
    "description": "High-tempo action sequence blending jump to hang into jumping jacks.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-snap-closeup",
    "cameraLabel": "Snap Zoom Close-Up",
    "clips": [
      [
        "Jump_To_Hang.fbx",
        "Jump To Hang"
      ],
      [
        "Jumping_Down_10.fbx",
        "Jumping Down"
      ],
      [
        "Jumping_Jacks.fbx",
        "Jumping Jacks"
      ]
    ]
  },
  {
    "id": "ex-action-06-shadow-strike",
    "name": "Shadow Strike",
    "category": "Action",
    "description": "High-tempo action sequence blending prone firing rifle into quick roll to run.",
    "rigMode": "ybot",
    "cameraPathId": "drone-orbital-drop",
    "cameraLabel": "Orbital Drone Drop",
    "clips": [
      [
        "Prone_Firing_Rifle_2.fbx",
        "Prone Firing Rifle"
      ],
      [
        "Put_Back_Rifle_Behind_Shoulder.fbx",
        "Put Back Rifle Behind Shoulder"
      ],
      [
        "Quick_Roll_To_Run.fbx",
        "Quick Roll To Run"
      ]
    ]
  },
  {
    "id": "ex-action-07-valkyrie-rush",
    "name": "Valkyrie Rush",
    "category": "Action",
    "description": "High-tempo action sequence blending rifle kneel to aim into rifle pull out.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Rifle_Kneel_To_Aim.fbx",
        "Rifle Kneel To Aim"
      ],
      [
        "Rifle_Prone_Hit_Reaction.fbx",
        "Rifle Prone Hit Reaction"
      ],
      [
        "Rifle_Prone_To_Kneel.fbx",
        "Rifle Prone To Kneel"
      ],
      [
        "Rifle_Pull_Out.fbx",
        "Rifle Pull Out"
      ]
    ]
  },
  {
    "id": "ex-action-08-neon-ambush",
    "name": "Neon Ambush",
    "category": "Action",
    "description": "High-tempo action sequence blending run and throw grenade into run backward left.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Run_And_Throw_Grenade.fbx",
        "Run And Throw Grenade"
      ],
      [
        "Run_Backward_Arc_Right_2.fbx",
        "Run Backward Arc Right"
      ],
      [
        "Run_Backward_Left.fbx",
        "Run Backward Left"
      ]
    ]
  },
  {
    "id": "ex-action-09-titan-breaker",
    "name": "Titan Breaker",
    "category": "Action",
    "description": "High-tempo action sequence blending running dive roll into running slide.",
    "rigMode": "ybot",
    "cameraPathId": "bounce-whip-reveal",
    "cameraLabel": "Whip-Bounce Reveal",
    "clips": [
      [
        "Running_Dive_Roll.fbx",
        "Running Dive Roll"
      ],
      [
        "Running_Right_Turn.fbx",
        "Running Right Turn"
      ],
      [
        "Running_Slide.fbx",
        "Running Slide"
      ]
    ]
  },
  {
    "id": "ex-action-10-steel-tempest",
    "name": "Steel Tempest",
    "category": "Action",
    "description": "High-tempo action sequence blending sprint forward into sprint turn.",
    "rigMode": "xbot",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Sprint_Forward.fbx",
        "Sprint Forward"
      ],
      [
        "Sprint_To_Backslide.fbx",
        "Sprint To Backslide"
      ],
      [
        "Sprint_To_Wall_Climb.fbx",
        "Sprint To Wall Climb"
      ],
      [
        "Sprint_Turn.fbx",
        "Sprint Turn"
      ]
    ]
  },
  {
    "id": "ex-action-11-crossfire-run",
    "name": "Crossfire Run",
    "category": "Action",
    "description": "High-tempo action sequence blending standing jump running landing into standing run back.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Standing_Jump_Running_Landing.fbx",
        "Standing Jump Running Landing"
      ],
      [
        "Standing_Melee_Run_Jump_Attack.fbx",
        "Standing Melee Run Jump Attack"
      ],
      [
        "Standing_Run_Back_2.fbx",
        "Standing Run Back"
      ]
    ]
  },
  {
    "id": "ex-action-12-crimson-leap",
    "name": "Crimson Leap",
    "category": "Action",
    "description": "High-tempo action sequence blending sword and shield attack into sword and shield crouch block.",
    "rigMode": "ybot",
    "cameraPathId": "drone-diagonal-sweep",
    "cameraLabel": "Diagonal Drone Sweep",
    "clips": [
      [
        "Sword_And_Shield_Attack_2.fbx",
        "Sword And Shield Attack"
      ],
      [
        "Sword_And_Shield_Casting_2.fbx",
        "Sword And Shield Casting"
      ],
      [
        "Sword_And_Shield_Crouch_Block_2.fbx",
        "Sword And Shield Crouch Block"
      ]
    ]
  },
  {
    "id": "ex-action-13-cliffside-sprint",
    "name": "Cliffside Sprint",
    "category": "Action",
    "description": "High-tempo action sequence blending two cycle sprint into unarmed run back.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Two_Cycle_Sprint.fbx",
        "Two Cycle Sprint"
      ],
      [
        "Unarmed_Jump_Running.fbx",
        "Unarmed Jump Running"
      ],
      [
        "Unarmed_Jump.fbx",
        "Unarmed Jump"
      ],
      [
        "Unarmed_Run_Back.fbx",
        "Unarmed Run Back"
      ]
    ]
  },
  {
    "id": "ex-action-14-apex-extraction",
    "name": "Apex Extraction",
    "category": "Action",
    "description": "High-tempo action sequence blending firing rifle into great sword 180 turn.",
    "rigMode": "mannequin",
    "cameraPathId": "helix-corkscrew-in",
    "cameraLabel": "Corkscrew Zoom In",
    "clips": [
      [
        "Firing_Rifle_4.fbx",
        "Firing Rifle"
      ],
      [
        "Flip_Kick.fbx",
        "Flip Kick"
      ],
      [
        "Great_Sword_180_Turn.fbx",
        "Great Sword 180 Turn"
      ]
    ]
  },
  {
    "id": "ex-action-15-overdrive-vault",
    "name": "Overdrive Vault",
    "category": "Action",
    "description": "High-tempo action sequence blending great sword slash into great sword turn.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-snap-closeup",
    "cameraLabel": "Snap Zoom Close-Up",
    "clips": [
      [
        "Great_Sword_Slash_3.fbx",
        "Great Sword Slash"
      ],
      [
        "Great_Sword_Strafe_3.fbx",
        "Great Sword Strafe"
      ],
      [
        "Great_Sword_Turn.fbx",
        "Great Sword Turn"
      ]
    ]
  },
  {
    "id": "ex-action-16-night-raid",
    "name": "Night Raid",
    "category": "Action",
    "description": "High-tempo action sequence blending jump into jumping up.",
    "rigMode": "xbot",
    "cameraPathId": "drone-orbital-drop",
    "cameraLabel": "Orbital Drone Drop",
    "clips": [
      [
        "Jump.fbx",
        "Jump"
      ],
      [
        "Jumping_13.fbx",
        "Jumping"
      ],
      [
        "Jumping_Down_11.fbx",
        "Jumping Down"
      ],
      [
        "Jumping_Up.fbx",
        "Jumping Up"
      ]
    ]
  },
  {
    "id": "ex-action-17-stormfront-charge",
    "name": "Stormfront Charge",
    "category": "Action",
    "description": "High-tempo action sequence blending mutant jumping into pistol run backward arc.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Mutant_Jumping.fbx",
        "Mutant Jumping"
      ],
      [
        "Pistol_Run_Arc.fbx",
        "Pistol Run Arc"
      ],
      [
        "Pistol_Run_Backward_Arc.fbx",
        "Pistol Run Backward Arc"
      ]
    ]
  },
  {
    "id": "ex-action-18-razor-turn",
    "name": "Razor Turn",
    "category": "Action",
    "description": "High-tempo action sequence blending rifle turn into run backward.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Rifle_Turn_5.fbx",
        "Rifle Turn"
      ],
      [
        "Roll_Left.fbx",
        "Roll Left"
      ],
      [
        "Run_Backward_3.fbx",
        "Run Backward"
      ]
    ]
  },
  {
    "id": "ex-action-19-echo-pursuit",
    "name": "Echo Pursuit",
    "category": "Action",
    "description": "High-tempo action sequence blending running into running jump.",
    "rigMode": "xbot",
    "cameraPathId": "bounce-whip-reveal",
    "cameraLabel": "Whip-Bounce Reveal",
    "clips": [
      [
        "Running_9.fbx",
        "Running"
      ],
      [
        "Running_Backward_Arc_3.fbx",
        "Running Backward Arc"
      ],
      [
        "Running_Backward.fbx",
        "Running Backward"
      ],
      [
        "Running_Jump.fbx",
        "Running Jump"
      ]
    ]
  },
  {
    "id": "ex-action-20-final-gambit",
    "name": "Final Gambit",
    "category": "Action",
    "description": "High-tempo action sequence blending sword and shield crouch block into sword and shield idle.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Sword_And_Shield_Crouch_Block.fbx",
        "Sword And Shield Crouch Block"
      ],
      [
        "Sword_And_Shield_Death.fbx",
        "Sword And Shield Death"
      ],
      [
        "Sword_And_Shield_Idle_3.fbx",
        "Sword And Shield Idle"
      ]
    ]
  },
  {
    "id": "ex-combat-01-iron-fist-gauntlet",
    "name": "Iron Fist Gauntlet",
    "category": "Combat",
    "description": "Aggressive combat chain linking action idle to fight idle with body block.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Action_Idle_To_Fight_Idle.fbx",
        "Action Idle To Fight Idle"
      ],
      [
        "Blocking_2.fbx",
        "Blocking"
      ],
      [
        "Blocking_Attack.fbx",
        "Blocking Attack"
      ],
      [
        "Body_Block.fbx",
        "Body Block"
      ]
    ]
  },
  {
    "id": "ex-combat-02-octagon-fury",
    "name": "Octagon Fury",
    "category": "Combat",
    "description": "Aggressive combat chain linking box jump with capoeira.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-snap-closeup",
    "cameraLabel": "Snap Zoom Close-Up",
    "clips": [
      [
        "Box_Jump.fbx",
        "Box Jump"
      ],
      [
        "Boxing_10.fbx",
        "Boxing"
      ],
      [
        "Capoeira_2.fbx",
        "Capoeira"
      ]
    ]
  },
  {
    "id": "ex-combat-03-dragon-kick",
    "name": "Dragon Kick",
    "category": "Combat",
    "description": "Aggressive combat chain linking cross punch with elbow punching.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-counter-360",
    "cameraLabel": "Counter-Orbit 360°",
    "clips": [
      [
        "Cross_Punch.fbx",
        "Cross Punch"
      ],
      [
        "Elbow_Punch.fbx",
        "Elbow Punch"
      ],
      [
        "Elbow_Punching.fbx",
        "Elbow Punching"
      ]
    ]
  },
  {
    "id": "ex-combat-04-midnight-brawl",
    "name": "Midnight Brawl",
    "category": "Combat",
    "description": "Aggressive combat chain linking fighting idle with flying kick.",
    "rigMode": "mannequin",
    "cameraPathId": "bounce-whip-reveal",
    "cameraLabel": "Whip-Bounce Reveal",
    "clips": [
      [
        "Fighting_Idle.fbx",
        "Fighting Idle"
      ],
      [
        "Flip_Kick_2.fbx",
        "Flip Kick"
      ],
      [
        "Flying_Bicycle_Kick.fbx",
        "Flying Bicycle Kick"
      ],
      [
        "Flying_Kick.fbx",
        "Flying Kick"
      ]
    ]
  },
  {
    "id": "ex-combat-05-counterstrike-drill",
    "name": "Counterstrike Drill",
    "category": "Combat",
    "description": "Aggressive combat chain linking great sword blocking with hook punch.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Great_Sword_Blocking_2.fbx",
        "Great Sword Blocking"
      ],
      [
        "Hook_2.fbx",
        "Hook"
      ],
      [
        "Hook_Punch.fbx",
        "Hook Punch"
      ]
    ]
  },
  {
    "id": "ex-combat-06-elbow-storm",
    "name": "Elbow Storm",
    "category": "Combat",
    "description": "Aggressive combat chain linking inside crescent kick with jab to elbow punch.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-turntable-cuts",
    "cameraLabel": "4-Angle Showcase",
    "clips": [
      [
        "Inside_Crescent_Kick.fbx",
        "Inside Crescent Kick"
      ],
      [
        "Jab_Cross_2.fbx",
        "Jab Cross"
      ],
      [
        "Jab_To_Elbow_Punch.fbx",
        "Jab To Elbow Punch"
      ]
    ]
  },
  {
    "id": "ex-combat-07-thunder-hook",
    "name": "Thunder Hook",
    "category": "Combat",
    "description": "Aggressive combat chain linking knee jabs to uppercut with kneeling inspecting.",
    "rigMode": "mannequin",
    "cameraPathId": "helix-corkscrew-in",
    "cameraLabel": "Corkscrew Zoom In",
    "clips": [
      [
        "Knee_Jabs_To_Uppercut.fbx",
        "Knee Jabs To Uppercut"
      ],
      [
        "Kneeling_Down.fbx",
        "Kneeling Down"
      ],
      [
        "Kneeling_Idle.fbx",
        "Kneeling Idle"
      ],
      [
        "Kneeling_Inspecting.fbx",
        "Kneeling Inspecting"
      ]
    ]
  },
  {
    "id": "ex-combat-08-ring-domination",
    "name": "Ring Domination",
    "category": "Combat",
    "description": "Aggressive combat chain linking left block with northern soul floor combo.",
    "rigMode": "xbot",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Left_Block_2.fbx",
        "Left Block"
      ],
      [
        "Mutant_Punch.fbx",
        "Mutant Punch"
      ],
      [
        "Northern_Soul_Floor_Combo.fbx",
        "Northern Soul Floor Combo"
      ]
    ]
  },
  {
    "id": "ex-combat-09-spartan-guard",
    "name": "Spartan Guard",
    "category": "Combat",
    "description": "Aggressive combat chain linking punch combo with quad punch.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Punch_Combo.fbx",
        "Punch Combo"
      ],
      [
        "Punching_Bag.fbx",
        "Punching Bag"
      ],
      [
        "Quad_Punch.fbx",
        "Quad Punch"
      ]
    ]
  },
  {
    "id": "ex-combat-10-sweep-finish",
    "name": "Sweep & Finish",
    "category": "Combat",
    "description": "Aggressive combat chain linking receiving an uppercut with rummaging.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Receiving_An_Uppercut.fbx",
        "Receiving An Uppercut"
      ],
      [
        "Roll_Kicking.fbx",
        "Roll Kicking"
      ],
      [
        "Roundhouse_Kick_2.fbx",
        "Roundhouse Kick"
      ],
      [
        "Rummaging.fbx",
        "Rummaging"
      ]
    ]
  },
  {
    "id": "ex-combat-11-knuckle-barrage",
    "name": "Knuckle Barrage",
    "category": "Combat",
    "description": "Aggressive combat chain linking standing block end with standing block.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Standing_Block_End.fbx",
        "Standing Block End"
      ],
      [
        "Standing_Block_Start.fbx",
        "Standing Block Start"
      ],
      [
        "Standing_Block.fbx",
        "Standing Block"
      ]
    ]
  },
  {
    "id": "ex-combat-12-shadow-sparring",
    "name": "Shadow Sparring",
    "category": "Combat",
    "description": "Aggressive combat chain linking standing idle to fight idle with standing melee punch.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-snap-closeup",
    "cameraLabel": "Snap Zoom Close-Up",
    "clips": [
      [
        "Standing_Idle_To_Fight_Idle.fbx",
        "Standing Idle To Fight Idle"
      ],
      [
        "Standing_Melee_Kick.fbx",
        "Standing Melee Kick"
      ],
      [
        "Standing_Melee_Punch.fbx",
        "Standing Melee Punch"
      ]
    ]
  },
  {
    "id": "ex-combat-13-roundhouse-surge",
    "name": "Roundhouse Surge",
    "category": "Combat",
    "description": "Aggressive combat chain linking strike foward jog with sword and shield crouch block idle.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-counter-360",
    "cameraLabel": "Counter-Orbit 360°",
    "clips": [
      [
        "Strike_Foward_Jog.fbx",
        "Strike Foward Jog"
      ],
      [
        "Sword_And_Shield_Block_Idle.fbx",
        "Sword And Shield Block Idle"
      ],
      [
        "Sword_And_Shield_Crouch_Block_2.fbx",
        "Sword And Shield Crouch Block"
      ],
      [
        "Sword_And_Shield_Crouch_Block_Idle.fbx",
        "Sword And Shield Crouch Block Idle"
      ]
    ]
  },
  {
    "id": "ex-combat-14-clinch-breaker",
    "name": "Clinch Breaker",
    "category": "Combat",
    "description": "Aggressive combat chain linking taunt with uppercut jab.",
    "rigMode": "xbot",
    "cameraPathId": "bounce-whip-reveal",
    "cameraLabel": "Whip-Bounce Reveal",
    "clips": [
      [
        "Taunt_2.fbx",
        "Taunt"
      ],
      [
        "Two_Hand_Sword_Combo.fbx",
        "Two Hand Sword Combo"
      ],
      [
        "Uppercut_Jab.fbx",
        "Uppercut Jab"
      ]
    ]
  },
  {
    "id": "ex-combat-15-titan-uppercut",
    "name": "Titan Uppercut",
    "category": "Combat",
    "description": "Aggressive combat chain linking box turn with capoeira.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Box_Turn.fbx",
        "Box Turn"
      ],
      [
        "Boxing_4.fbx",
        "Boxing"
      ],
      [
        "Capoeira_3.fbx",
        "Capoeira"
      ]
    ]
  },
  {
    "id": "ex-combat-16-rapid-fire-jabs",
    "name": "Rapid Fire Jabs",
    "category": "Combat",
    "description": "Aggressive combat chain linking boxing with flip kick.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-turntable-cuts",
    "cameraLabel": "4-Angle Showcase",
    "clips": [
      [
        "Boxing.fbx",
        "Boxing"
      ],
      [
        "Center_Block.fbx",
        "Center Block"
      ],
      [
        "Fight_Idle.fbx",
        "Fight Idle"
      ],
      [
        "Flip_Kick.fbx",
        "Flip Kick"
      ]
    ]
  },
  {
    "id": "ex-combat-17-steel-shin-strike",
    "name": "Steel Shin Strike",
    "category": "Combat",
    "description": "Aggressive combat chain linking great sword blocking with illegal elbow punch.",
    "rigMode": "xbot",
    "cameraPathId": "helix-corkscrew-in",
    "cameraLabel": "Corkscrew Zoom In",
    "clips": [
      [
        "Great_Sword_Blocking.fbx",
        "Great Sword Blocking"
      ],
      [
        "Hook_4.fbx",
        "Hook"
      ],
      [
        "Illegal_Elbow_Punch_3.fbx",
        "Illegal Elbow Punch"
      ]
    ]
  },
  {
    "id": "ex-combat-18-backflip-counter",
    "name": "Backflip Counter",
    "category": "Combat",
    "description": "Aggressive combat chain linking illegal knee with kicking.",
    "rigMode": "ybot",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Illegal_Knee.fbx",
        "Illegal Knee"
      ],
      [
        "Kick_To_The_Groin_3.fbx",
        "Kick To The Groin"
      ],
      [
        "Kicking_11.fbx",
        "Kicking"
      ]
    ]
  },
  {
    "id": "ex-combat-19-last-round-rush",
    "name": "Last Round Rush",
    "category": "Combat",
    "description": "Aggressive combat chain linking kicking with mma kick.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Kicking_4.fbx",
        "Kicking"
      ],
      [
        "Lead_Jab_3.fbx",
        "Lead Jab"
      ],
      [
        "Left_Block.fbx",
        "Left Block"
      ],
      [
        "Mma_Kick_3.fbx",
        "Mma Kick"
      ]
    ]
  },
  {
    "id": "ex-combat-20-apex-knockout",
    "name": "Apex Knockout",
    "category": "Combat",
    "description": "Aggressive combat chain linking lead jab with mma kick.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Lead_Jab_5.fbx",
        "Lead Jab"
      ],
      [
        "Left_Block.fbx",
        "Left Block"
      ],
      [
        "Mma_Kick_3.fbx",
        "Mma Kick"
      ]
    ]
  },
  {
    "id": "ex-dance-01-velvet-groove",
    "name": "Velvet Groove",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from arms hip hop dance through belly dance.",
    "rigMode": "xbot",
    "cameraPathId": "helix-rising",
    "cameraLabel": "Rising Helix",
    "clips": [
      [
        "Arms_Hip_Hop_Dance.fbx",
        "Arms Hip Hop Dance"
      ],
      [
        "Bboy_Uprock_Start.fbx",
        "Bboy Uprock Start"
      ],
      [
        "Bboy_Uprock.fbx",
        "Bboy Uprock"
      ],
      [
        "Belly_Dance.fbx",
        "Belly Dance"
      ]
    ]
  },
  {
    "id": "ex-dance-02-electric-boogie",
    "name": "Electric Boogie",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from breakdance 1990 through breakdance footwork to freeze.",
    "rigMode": "ybot",
    "cameraPathId": "drone-figure-eight",
    "cameraLabel": "Drone Figure-Eight",
    "clips": [
      [
        "Breakdance_1990_2.fbx",
        "Breakdance 1990"
      ],
      [
        "Breakdance_Footwork_1.fbx",
        "Breakdance Footwork 1"
      ],
      [
        "Breakdance_Footwork_To_Freeze.fbx",
        "Breakdance Footwork To Freeze"
      ]
    ]
  },
  {
    "id": "ex-dance-03-midnight-cypher",
    "name": "Midnight Cypher",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from breakdance ready through breakdance uprock var 1 end.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-s-curve",
    "cameraLabel": "S-Curve Showcase",
    "clips": [
      [
        "Breakdance_Ready_2.fbx",
        "Breakdance Ready"
      ],
      [
        "Breakdance_Uprock_To_Ground_2.fbx",
        "Breakdance Uprock To Ground"
      ],
      [
        "Breakdance_Uprock_Var_1_End.fbx",
        "Breakdance Uprock Var 1 End"
      ]
    ]
  },
  {
    "id": "ex-dance-04-solar-rhythm",
    "name": "Solar Rhythm",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from capoeira through catwalk twist l to twist r.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Capoeira_2.fbx",
        "Capoeira"
      ],
      [
        "Catwalk_Idle_Twist_L_2.fbx",
        "Catwalk Idle Twist L"
      ],
      [
        "Catwalk_Idle_Twist_R_2.fbx",
        "Catwalk Idle Twist R"
      ],
      [
        "Catwalk_Twist_L_To_Twist_R_2.fbx",
        "Catwalk Twist L To Twist R"
      ]
    ]
  },
  {
    "id": "ex-dance-05-club-fever",
    "name": "Club Fever",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from catwalk twist r to twist l through catwalk walk stop twist r.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-high-angle",
    "cameraLabel": "High-Angle Orbit",
    "clips": [
      [
        "Catwalk_Twist_R_To_Twist_L_2.fbx",
        "Catwalk Twist R To Twist L"
      ],
      [
        "Catwalk_Walk_Stop_Twist_L_2.fbx",
        "Catwalk Walk Stop Twist L"
      ],
      [
        "Catwalk_Walk_Stop_Twist_R_2.fbx",
        "Catwalk Walk Stop Twist R"
      ]
    ]
  },
  {
    "id": "ex-dance-06-street-footwork",
    "name": "Street Footwork",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from dancing running man through front twist flip.",
    "rigMode": "mannequin",
    "cameraPathId": "helix-vortex-wave",
    "cameraLabel": "Double-Loop Vortex",
    "clips": [
      [
        "Dancing_Running_Man.fbx",
        "Dancing Running Man"
      ],
      [
        "Flair_2.fbx",
        "Flair"
      ],
      [
        "Front_Twist_Flip.fbx",
        "Front Twist Flip"
      ]
    ]
  },
  {
    "id": "ex-dance-07-rumba-nights",
    "name": "Rumba Nights",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from headspin end through injured wave idle.",
    "rigMode": "xbot",
    "cameraPathId": "bounce-hopping-arc",
    "cameraLabel": "Hopping Arc",
    "clips": [
      [
        "Headspin_End.fbx",
        "Headspin End"
      ],
      [
        "Hip_Hop_Dancing_10.fbx",
        "Hip Hop Dancing"
      ],
      [
        "House_Dancing_2.fbx",
        "House Dancing"
      ],
      [
        "Injured_Wave_Idle.fbx",
        "Injured Wave Idle"
      ]
    ]
  },
  {
    "id": "ex-dance-08-samba-carnival",
    "name": "Samba Carnival",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from locking hip hop dance through northern soul floor combo.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-slow-hero",
    "cameraLabel": "Hero 180° Arc",
    "clips": [
      [
        "Locking_Hip_Hop_Dance.fbx",
        "Locking Hip Hop Dance"
      ],
      [
        "Northern_Soul_Dance.fbx",
        "Northern Soul Dance"
      ],
      [
        "Northern_Soul_Floor_Combo.fbx",
        "Northern Soul Floor Combo"
      ]
    ]
  },
  {
    "id": "ex-dance-09-pop-lock-jam",
    "name": "Pop & Lock Jam",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from robot hip hop dance through run and swing.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-reveal-rise",
    "cameraLabel": "Drone Reveal Rise",
    "clips": [
      [
        "Robot_Hip_Hop_Dance.fbx",
        "Robot Hip Hop Dance"
      ],
      [
        "Rumba_Dancing.fbx",
        "Rumba Dancing"
      ],
      [
        "Run_And_Swing.fbx",
        "Run And Swing"
      ]
    ]
  },
  {
    "id": "ex-dance-10-neon-freestyle",
    "name": "Neon Freestyle",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from silly dancing through step hip hop dance.",
    "rigMode": "xbot",
    "cameraPathId": "helix-spiral-out",
    "cameraLabel": "Spiral Pull-Back",
    "clips": [
      [
        "Silly_Dancing_2.fbx",
        "Silly Dancing"
      ],
      [
        "Snake_Hip_Hop_Dance.fbx",
        "Snake Hip Hop Dance"
      ],
      [
        "Start_Swinging.fbx",
        "Start Swinging"
      ],
      [
        "Step_Hip_Hop_Dance.fbx",
        "Step Hip Hop Dance"
      ]
    ]
  },
  {
    "id": "ex-dance-11-floorwork-flow",
    "name": "Floorwork Flow",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from swing to land through wave hip hop dance.",
    "rigMode": "ybot",
    "cameraPathId": "helix-rising",
    "cameraLabel": "Rising Helix",
    "clips": [
      [
        "Swing_To_Land_2.fbx",
        "Swing To Land"
      ],
      [
        "Twist_Dance.fbx",
        "Twist Dance"
      ],
      [
        "Wave_Hip_Hop_Dance_2.fbx",
        "Wave Hip Hop Dance"
      ]
    ]
  },
  {
    "id": "ex-dance-12-house-session",
    "name": "House Session",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from breakdance ending 2 through breakdance footwork to idle.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-figure-eight",
    "cameraLabel": "Drone Figure-Eight",
    "clips": [
      [
        "Breakdance_Ending_2.fbx",
        "Breakdance Ending 2"
      ],
      [
        "Breakdance_Footwork_3.fbx",
        "Breakdance Footwork 3"
      ],
      [
        "Breakdance_Footwork_To_Idle.fbx",
        "Breakdance Footwork To Idle"
      ]
    ]
  },
  {
    "id": "ex-dance-13-swing-revival",
    "name": "Swing Revival",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from breakdance ready through capoeira.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-s-curve",
    "cameraLabel": "S-Curve Showcase",
    "clips": [
      [
        "Breakdance_Ready_3.fbx",
        "Breakdance Ready"
      ],
      [
        "Breakdance_Uprock_Var_2.fbx",
        "Breakdance Uprock Var 2"
      ],
      [
        "Breakdance_Uprock.fbx",
        "Breakdance Uprock"
      ],
      [
        "Capoeira_3.fbx",
        "Capoeira"
      ]
    ]
  },
  {
    "id": "ex-dance-14-jazz-fusion",
    "name": "Jazz Fusion",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from catwalk idle twist r through catwalk walk stop twist r.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Catwalk_Idle_Twist_R.fbx",
        "Catwalk Idle Twist R"
      ],
      [
        "Catwalk_Walk_Stop_Twist_L.fbx",
        "Catwalk Walk Stop Twist L"
      ],
      [
        "Catwalk_Walk_Stop_Twist_R.fbx",
        "Catwalk Walk Stop Twist R"
      ]
    ]
  },
  {
    "id": "ex-dance-15-tempo-drift",
    "name": "Tempo Drift",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from dancing through flair.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-high-angle",
    "cameraLabel": "High-Angle Orbit",
    "clips": [
      [
        "Dancing_6.fbx",
        "Dancing"
      ],
      [
        "Female_Dance_Pose_4.fbx",
        "Female Dance Pose"
      ],
      [
        "Flair_3.fbx",
        "Flair"
      ]
    ]
  },
  {
    "id": "ex-dance-16-spotlight-shuffle",
    "name": "Spotlight Shuffle",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from flair through jazz dancing.",
    "rigMode": "xbot",
    "cameraPathId": "helix-vortex-wave",
    "cameraLabel": "Double-Loop Vortex",
    "clips": [
      [
        "Flair.fbx",
        "Flair"
      ],
      [
        "Hip_Hop_Dancing_12.fbx",
        "Hip Hop Dancing"
      ],
      [
        "House_Dancing_3.fbx",
        "House Dancing"
      ],
      [
        "Jazz_Dancing_3.fbx",
        "Jazz Dancing"
      ]
    ]
  },
  {
    "id": "ex-dance-17-urban-pulse",
    "name": "Urban Pulse",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from hip hop dancing through jazz dancing.",
    "rigMode": "ybot",
    "cameraPathId": "bounce-hopping-arc",
    "cameraLabel": "Hopping Arc",
    "clips": [
      [
        "Hip_Hop_Dancing_17.fbx",
        "Hip Hop Dancing"
      ],
      [
        "House_Dancing_3.fbx",
        "House Dancing"
      ],
      [
        "Jazz_Dancing_3.fbx",
        "Jazz Dancing"
      ]
    ]
  },
  {
    "id": "ex-dance-18-b-boy-showdown",
    "name": "B-Boy Showdown",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from hip hop dancing through jazz dancing.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-slow-hero",
    "cameraLabel": "Hero 180° Arc",
    "clips": [
      [
        "Hip_Hop_Dancing_9.fbx",
        "Hip Hop Dancing"
      ],
      [
        "House_Dancing.fbx",
        "House Dancing"
      ],
      [
        "Jazz_Dancing_3.fbx",
        "Jazz Dancing"
      ]
    ]
  },
  {
    "id": "ex-dance-19-encore-spin",
    "name": "Encore Spin",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from kettlebell swing through salsa dancing.",
    "rigMode": "xbot",
    "cameraPathId": "drone-reveal-rise",
    "cameraLabel": "Drone Reveal Rise",
    "clips": [
      [
        "Kettlebell_Swing_3.fbx",
        "Kettlebell Swing"
      ],
      [
        "Male_Dance_Pose_4.fbx",
        "Male Dance Pose"
      ],
      [
        "Roundhouse_Kick.fbx",
        "Roundhouse Kick"
      ],
      [
        "Salsa_Dancing_2.fbx",
        "Salsa Dancing"
      ]
    ]
  },
  {
    "id": "ex-dance-20-starlight-finale",
    "name": "Starlight Finale",
    "category": "Dance",
    "description": "Rhythmic dance phrase flowing from salsa dancing through silly dancing.",
    "rigMode": "ybot",
    "cameraPathId": "helix-spiral-out",
    "cameraLabel": "Spiral Pull-Back",
    "clips": [
      [
        "Salsa_Dancing_4.fbx",
        "Salsa Dancing"
      ],
      [
        "Samba_Dancing_3.fbx",
        "Samba Dancing"
      ],
      [
        "Silly_Dancing.fbx",
        "Silly Dancing"
      ]
    ]
  },
  {
    "id": "ex-thriller-01-silent-perimeter",
    "name": "Silent Perimeter",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from 180 turn w/ briefcase to backward walking turn.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-slow-push",
    "cameraLabel": "Slow Push-In",
    "clips": [
      [
        "180_Turn_W_Briefcase_2.fbx",
        "180 Turn W/ Briefcase"
      ],
      [
        "Aiming.fbx",
        "Aiming"
      ],
      [
        "Backward_Right_Turn_2.fbx",
        "Backward Right Turn"
      ],
      [
        "Backward_Walking_Turn.fbx",
        "Backward Walking Turn"
      ]
    ]
  },
  {
    "id": "ex-thriller-02-dead-drop",
    "name": "Dead Drop",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from catwalk twist l to twist r to catwalk twist r to walk 180.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-vertigo-dolly",
    "cameraLabel": "Vertigo Dolly Zoom",
    "clips": [
      [
        "Catwalk_Twist_L_To_Twist_R_2.fbx",
        "Catwalk Twist L To Twist R"
      ],
      [
        "Catwalk_Twist_R_To_Twist_L_2.fbx",
        "Catwalk Twist R To Twist L"
      ],
      [
        "Catwalk_Twist_R_To_Walk_180_2.fbx",
        "Catwalk Twist R To Walk 180"
      ]
    ]
  },
  {
    "id": "ex-thriller-03-blackout-entry",
    "name": "Blackout Entry",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from climbing a rope to climbing to top.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Climbing_A_Rope_2.fbx",
        "Climbing A Rope"
      ],
      [
        "Climbing_Ladder.fbx",
        "Climbing Ladder"
      ],
      [
        "Climbing_To_Top.fbx",
        "Climbing To Top"
      ]
    ]
  },
  {
    "id": "ex-thriller-04-corner-watch",
    "name": "Corner Watch",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from crouch torch turn right 90 to crouch turn left 90.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Crouch_Torch_Turn_Right_90.fbx",
        "Crouch Torch Turn Right 90"
      ],
      [
        "Crouch_Torch_Walk_Left.fbx",
        "Crouch Torch Walk Left"
      ],
      [
        "Crouch_Torch_Walk_Right.fbx",
        "Crouch Torch Walk Right"
      ],
      [
        "Crouch_Turn_Left_90_2.fbx",
        "Crouch Turn Left 90"
      ]
    ]
  },
  {
    "id": "ex-thriller-05-night-surveillance",
    "name": "Night Surveillance",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from draw a great sword 1 to drunk running left turn.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Draw_A_Great_Sword_1.fbx",
        "Draw A Great Sword 1"
      ],
      [
        "Drop_To_Freehang.fbx",
        "Drop To Freehang"
      ],
      [
        "Drunk_Running_Left_Turn.fbx",
        "Drunk Running Left Turn"
      ]
    ]
  },
  {
    "id": "ex-thriller-06-cold-trail",
    "name": "Cold Trail",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from grab rifle from the side and put back to great sword crouching.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Grab_Rifle_From_The_Side_And_Put_Back.fbx",
        "Grab Rifle From The Side And Put Back"
      ],
      [
        "Great_Sword_180_Turn_2.fbx",
        "Great Sword 180 Turn"
      ],
      [
        "Great_Sword_Crouching_2.fbx",
        "Great Sword Crouching"
      ]
    ]
  },
  {
    "id": "ex-thriller-07-ghost-corridor",
    "name": "Ghost Corridor",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from injured walk left turn to jump to hang.",
    "rigMode": "ybot",
    "cameraPathId": "flyover-overhead",
    "cameraLabel": "Overhead Flyover",
    "clips": [
      [
        "Injured_Walk_Left_Turn.fbx",
        "Injured Walk Left Turn"
      ],
      [
        "Iv_Pole_Walking.fbx",
        "Iv Pole Walking"
      ],
      [
        "Jump_To_Freehang.fbx",
        "Jump To Freehang"
      ],
      [
        "Jump_To_Hang.fbx",
        "Jump To Hang"
      ]
    ]
  },
  {
    "id": "ex-thriller-08-covert-sweep",
    "name": "Covert Sweep",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from pistol run to pistol stand to kneel.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Pistol_Run_2.fbx",
        "Pistol Run"
      ],
      [
        "Pistol_Run_Backward.fbx",
        "Pistol Run Backward"
      ],
      [
        "Pistol_Stand_To_Kneel.fbx",
        "Pistol Stand To Kneel"
      ]
    ]
  },
  {
    "id": "ex-thriller-09-asset-extraction",
    "name": "Asset Extraction",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from rifle crouch walk to rifle down to aim.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Rifle_Crouch_Walk_2.fbx",
        "Rifle Crouch Walk"
      ],
      [
        "Rifle_Death.fbx",
        "Rifle Death"
      ],
      [
        "Rifle_Down_To_Aim.fbx",
        "Rifle Down To Aim"
      ]
    ]
  },
  {
    "id": "ex-thriller-10-glass-house",
    "name": "Glass House",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from right cover sneak to right turn w/ briefcase.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Right_Cover_Sneak_2.fbx",
        "Right Cover Sneak"
      ],
      [
        "Right_Strafe_Walking.fbx",
        "Right Strafe Walking"
      ],
      [
        "Right_Turn_10.fbx",
        "Right Turn"
      ],
      [
        "Right_Turn_W_Briefcase_2.fbx",
        "Right Turn W/ Briefcase"
      ]
    ]
  },
  {
    "id": "ex-thriller-11-cipher-signal",
    "name": "Cipher Signal",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from standing aim walk forward to standing cover turn.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-slow-push",
    "cameraLabel": "Slow Push-In",
    "clips": [
      [
        "Standing_Aim_Walk_Forward.fbx",
        "Standing Aim Walk Forward"
      ],
      [
        "Standing_Cover_To_Cover.fbx",
        "Standing Cover To Cover"
      ],
      [
        "Standing_Cover_Turn.fbx",
        "Standing Cover Turn"
      ]
    ]
  },
  {
    "id": "ex-thriller-12-watchtower-peek",
    "name": "Watchtower Peek",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from start climbing ladder to stop walking with rifle.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-vertigo-dolly",
    "cameraLabel": "Vertigo Dolly Zoom",
    "clips": [
      [
        "Start_Climbing_Ladder.fbx",
        "Start Climbing Ladder"
      ],
      [
        "Stop_Walking_2.fbx",
        "Stop Walking"
      ],
      [
        "Stop_Walking_With_Rifle.fbx",
        "Stop Walking With Rifle"
      ]
    ]
  },
  {
    "id": "ex-thriller-13-safehouse-check",
    "name": "Safehouse Check",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from unarmed walk back to walk backward arc left.",
    "rigMode": "ybot",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Unarmed_Walk_Back.fbx",
        "Unarmed Walk Back"
      ],
      [
        "Walk_Backward_2.fbx",
        "Walk Backward"
      ],
      [
        "Walk_Backward_Arc_2.fbx",
        "Walk Backward Arc"
      ],
      [
        "Walk_Backward_Arc_Left.fbx",
        "Walk Backward Arc Left"
      ]
    ]
  },
  {
    "id": "ex-thriller-14-whisper-protocol",
    "name": "Whisper Protocol",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from walk with rifle to walking arc left.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Walk_With_Rifle_2.fbx",
        "Walk With Rifle"
      ],
      [
        "Walking_10.fbx",
        "Walking"
      ],
      [
        "Walking_Arc_Left.fbx",
        "Walking Arc Left"
      ]
    ]
  },
  {
    "id": "ex-thriller-15-redline-alert",
    "name": "Redline Alert",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from catwalk sequence 04 to catwalk walk forward 02.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Catwalk_Sequence_04.fbx",
        "Catwalk Sequence 04"
      ],
      [
        "Catwalk_Twist_R_To_Twist_L.fbx",
        "Catwalk Twist R To Twist L"
      ],
      [
        "Catwalk_Walk_Forward_02.fbx",
        "Catwalk Walk Forward 02"
      ]
    ]
  },
  {
    "id": "ex-thriller-16-shadowed-alley",
    "name": "Shadowed Alley",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from crouch to stand to crouch walk left.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Crouch_To_Stand.fbx",
        "Crouch To Stand"
      ],
      [
        "Crouch_Walk_Back.fbx",
        "Crouch Walk Back"
      ],
      [
        "Crouch_Walk_Forward.fbx",
        "Crouch Walk Forward"
      ],
      [
        "Crouch_Walk_Left.fbx",
        "Crouch Walk Left"
      ]
    ]
  },
  {
    "id": "ex-thriller-17-double-agent",
    "name": "Double Agent",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from great sword turn to hanging idle.",
    "rigMode": "xbot",
    "cameraPathId": "flyover-overhead",
    "cameraLabel": "Overhead Flyover",
    "clips": [
      [
        "Great_Sword_Turn.fbx",
        "Great Sword Turn"
      ],
      [
        "Gunplay_4.fbx",
        "Gunplay"
      ],
      [
        "Hanging_Idle.fbx",
        "Hanging Idle"
      ]
    ]
  },
  {
    "id": "ex-thriller-18-tactical-retreat",
    "name": "Tactical Retreat",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from pistol jump to pistol strafe.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Pistol_Jump.fbx",
        "Pistol Jump"
      ],
      [
        "Pistol_Run.fbx",
        "Pistol Run"
      ],
      [
        "Pistol_Strafe.fbx",
        "Pistol Strafe"
      ]
    ]
  },
  {
    "id": "ex-thriller-19-last-witness",
    "name": "Last Witness",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from rifle turn to run backwards.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Rifle_Turn.fbx",
        "Rifle Turn"
      ],
      [
        "Right_Turn_12.fbx",
        "Right Turn"
      ],
      [
        "Right_Turn_W_Briefcase.fbx",
        "Right Turn W/ Briefcase"
      ],
      [
        "Run_Backwards_5.fbx",
        "Run Backwards"
      ]
    ]
  },
  {
    "id": "ex-thriller-20-zero-hour",
    "name": "Zero Hour",
    "category": "Thriller",
    "description": "Suspenseful tactical sequence moving from start walking to sword and shield crouch block.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Start_Walking_3.fbx",
        "Start Walking"
      ],
      [
        "Sword_And_Shield_180_Turn.fbx",
        "Sword And Shield 180 Turn"
      ],
      [
        "Sword_And_Shield_Crouch_Block.fbx",
        "Sword And Shield Crouch Block"
      ]
    ]
  },
  {
    "id": "ex-cinema-01-dawn-arrival",
    "name": "Dawn Arrival",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing 180 turn w/ briefcase with backward right turn.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "180_Turn_W_Briefcase_2.fbx",
        "180 Turn W/ Briefcase"
      ],
      [
        "Action_Idle_To_Standing_Idle.fbx",
        "Action Idle To Standing Idle"
      ],
      [
        "Angry_Point.fbx",
        "Angry Point"
      ],
      [
        "Backward_Right_Turn_2.fbx",
        "Backward Right Turn"
      ]
    ]
  },
  {
    "id": "ex-cinema-02-astral-ascent",
    "name": "Astral Ascent",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing catwalk walk forward 01 with catwalk walk forward highknees.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Catwalk_Walk_Forward_01.fbx",
        "Catwalk Walk Forward 01"
      ],
      [
        "Catwalk_Walk_Forward_Crossed.fbx",
        "Catwalk Walk Forward Crossed"
      ],
      [
        "Catwalk_Walk_Forward_HighKnees.fbx",
        "Catwalk Walk Forward HighKnees"
      ]
    ]
  },
  {
    "id": "ex-cinema-03-crown-of-iron",
    "name": "Crown of Iron",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing crouch torch walk forward with crouch turn left 90.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-orbital-drop",
    "cameraLabel": "Orbital Drone Drop",
    "clips": [
      [
        "Crouch_Torch_Walk_Forward.fbx",
        "Crouch Torch Walk Forward"
      ],
      [
        "Crouch_Turn_Left_90_2.fbx",
        "Crouch Turn Left 90"
      ],
      [
        "Crouch_Turn_Left_90.fbx",
        "Crouch Turn Left 90"
      ]
    ]
  },
  {
    "id": "ex-cinema-04-the-turning-point",
    "name": "The Turning Point",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing dwarf walk with fall a land to standing idle 01.",
    "rigMode": "xbot",
    "cameraPathId": "helix-descending",
    "cameraLabel": "Descending Helix",
    "clips": [
      [
        "Dwarf_Walk_2.fbx",
        "Dwarf Walk"
      ],
      [
        "Elbow_Uppercut_Combo.fbx",
        "Elbow Uppercut Combo"
      ],
      [
        "Fall_A_Land_To_Run_Forward.fbx",
        "Fall A Land To Run Forward"
      ],
      [
        "Fall_A_Land_To_Standing_Idle_01.fbx",
        "Fall A Land To Standing Idle 01"
      ]
    ]
  },
  {
    "id": "ex-cinema-05-ember-horizon",
    "name": "Ember Horizon",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing flying knee punch combo with great sword 180 turn.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-slow-hero",
    "cameraLabel": "Hero 180° Arc",
    "clips": [
      [
        "Flying_Knee_Punch_Combo.fbx",
        "Flying Knee Punch Combo"
      ],
      [
        "Goalkeeper_Idle_2.fbx",
        "Goalkeeper Idle"
      ],
      [
        "Great_Sword_180_Turn_2.fbx",
        "Great Sword 180 Turn"
      ]
    ]
  },
  {
    "id": "ex-cinema-06-final-stand",
    "name": "Final Stand",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing idle crouching aiming with idle to running.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-reveal-rise",
    "cameraLabel": "Drone Reveal Rise",
    "clips": [
      [
        "Idle_Crouching_Aiming.fbx",
        "Idle Crouching Aiming"
      ],
      [
        "Idle_To_Push_Up.fbx",
        "Idle To Push Up"
      ],
      [
        "Idle_To_Running.fbx",
        "Idle To Running"
      ]
    ]
  },
  {
    "id": "ex-cinema-07-echoes-of-valor",
    "name": "Echoes of Valor",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing left strafe walk with look around.",
    "rigMode": "xbot",
    "cameraPathId": "helix-spiral-out",
    "cameraLabel": "Spiral Pull-Back",
    "clips": [
      [
        "Left_Strafe_Walk.fbx",
        "Left Strafe Walk"
      ],
      [
        "Left_Turn_W_Briefcase.fbx",
        "Left Turn W/ Briefcase"
      ],
      [
        "Left_Turn_WBriefcase.fbx",
        "Left Turn W/Briefcase"
      ],
      [
        "Look_Around_2.fbx",
        "Look Around"
      ]
    ]
  },
  {
    "id": "ex-cinema-08-sovereign-entrance",
    "name": "Sovereign Entrance",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing pistol kneeling idle with pistol walk backward arc.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-s-curve",
    "cameraLabel": "S-Curve Showcase",
    "clips": [
      [
        "Pistol_Kneeling_Idle.fbx",
        "Pistol Kneeling Idle"
      ],
      [
        "Pistol_Walk_Arc_2.fbx",
        "Pistol Walk Arc"
      ],
      [
        "Pistol_Walk_Backward_Arc_2.fbx",
        "Pistol Walk Backward Arc"
      ]
    ]
  },
  {
    "id": "ex-cinema-09-fallen-oath",
    "name": "Fallen Oath",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing rifle kneel to stand with rifle turn and kick.",
    "rigMode": "mannequin",
    "cameraPathId": "flyover-overhead",
    "cameraLabel": "Overhead Flyover",
    "clips": [
      [
        "Rifle_Kneel_To_Stand.fbx",
        "Rifle Kneel To Stand"
      ],
      [
        "Rifle_Turn_2.fbx",
        "Rifle Turn"
      ],
      [
        "Rifle_Turn_And_Kick.fbx",
        "Rifle Turn And Kick"
      ]
    ]
  },
  {
    "id": "ex-cinema-10-starborn-wake",
    "name": "Starborn Wake",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing standing 1h cast spell 01 with standing aim idle 01.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Standing_1H_Cast_Spell_01.fbx",
        "Standing 1H Cast Spell 01"
      ],
      [
        "Standing_2H_Magic_Area_Attack_01.fbx",
        "Standing 2H Magic Area Attack 01"
      ],
      [
        "Standing_2H_Magic_Attack_01.fbx",
        "Standing 2H Magic Attack 01"
      ],
      [
        "Standing_Aim_Idle_01.fbx",
        "Standing Aim Idle 01"
      ]
    ]
  },
  {
    "id": "ex-cinema-11-citadel-gate",
    "name": "Citadel Gate",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing standing torch walk right with standing turn left 90.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Standing_Torch_Walk_Right.fbx",
        "Standing Torch Walk Right"
      ],
      [
        "Standing_Turn_Left_90_2.fbx",
        "Standing Turn Left 90"
      ],
      [
        "Standing_Turn_Left_90.fbx",
        "Standing Turn Left 90"
      ]
    ]
  },
  {
    "id": "ex-cinema-12-twilight-departure",
    "name": "Twilight Departure",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing turn left 45 degrees with turning.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Turn_Left_45_Degrees.fbx",
        "Turn Left 45 Degrees"
      ],
      [
        "Turn_To_Running.fbx",
        "Turn To Running"
      ],
      [
        "Turning_2.fbx",
        "Turning"
      ]
    ]
  },
  {
    "id": "ex-cinema-13-prophet-call",
    "name": "Prophet Call",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing walk forward right with walk strafe left.",
    "rigMode": "xbot",
    "cameraPathId": "drone-orbital-drop",
    "cameraLabel": "Orbital Drone Drop",
    "clips": [
      [
        "Walk_Forward_Right.fbx",
        "Walk Forward Right"
      ],
      [
        "Walk_Left.fbx",
        "Walk Left"
      ],
      [
        "Walk_Right.fbx",
        "Walk Right"
      ],
      [
        "Walk_Strafe_Left.fbx",
        "Walk Strafe Left"
      ]
    ]
  },
  {
    "id": "ex-cinema-14-golden-hour-stride",
    "name": "Golden Hour Stride",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing catwalk idle twist l with catwalk twist l to twist r.",
    "rigMode": "ybot",
    "cameraPathId": "helix-descending",
    "cameraLabel": "Descending Helix",
    "clips": [
      [
        "Catwalk_Idle_Twist_L.fbx",
        "Catwalk Idle Twist L"
      ],
      [
        "Catwalk_Sequence_02.fbx",
        "Catwalk Sequence 02"
      ],
      [
        "Catwalk_Twist_L_To_Twist_R.fbx",
        "Catwalk Twist L To Twist R"
      ]
    ]
  },
  {
    "id": "ex-cinema-15-silent-vigil",
    "name": "Silent Vigil",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing drunk idle variation with dwarf walk.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-slow-hero",
    "cameraLabel": "Hero 180° Arc",
    "clips": [
      [
        "Drunk_Idle_Variation.fbx",
        "Drunk Idle Variation"
      ],
      [
        "Dwarf_Idle.fbx",
        "Dwarf Idle"
      ],
      [
        "Dwarf_Walk.fbx",
        "Dwarf Walk"
      ]
    ]
  },
  {
    "id": "ex-cinema-16-obsidian-spell",
    "name": "Obsidian Spell",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing great sword strafe with hanging idle.",
    "rigMode": "xbot",
    "cameraPathId": "drone-reveal-rise",
    "cameraLabel": "Drone Reveal Rise",
    "clips": [
      [
        "Great_Sword_Strafe_3.fbx",
        "Great Sword Strafe"
      ],
      [
        "Great_Sword_Turn.fbx",
        "Great Sword Turn"
      ],
      [
        "Great_Sword_Walk.fbx",
        "Great Sword Walk"
      ],
      [
        "Hanging_Idle_3.fbx",
        "Hanging Idle"
      ]
    ]
  },
  {
    "id": "ex-cinema-17-first-light",
    "name": "First Light",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing left turn with looking.",
    "rigMode": "ybot",
    "cameraPathId": "helix-spiral-out",
    "cameraLabel": "Spiral Pull-Back",
    "clips": [
      [
        "Left_Turn_9.fbx",
        "Left Turn"
      ],
      [
        "Look_Around_3.fbx",
        "Look Around"
      ],
      [
        "Looking_3.fbx",
        "Looking"
      ]
    ]
  },
  {
    "id": "ex-cinema-18-mythic-resolve",
    "name": "Mythic Resolve",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing rifle idle with right turn.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-s-curve",
    "cameraLabel": "S-Curve Showcase",
    "clips": [
      [
        "Rifle_Idle_3.fbx",
        "Rifle Idle"
      ],
      [
        "Rifle_Turn_3.fbx",
        "Rifle Turn"
      ],
      [
        "Right_Turn_11.fbx",
        "Right Turn"
      ]
    ]
  },
  {
    "id": "ex-cinema-19-unbroken-vow",
    "name": "Unbroken Vow",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing standing 2h magic attack 04 with standing torch turn left 90.",
    "rigMode": "xbot",
    "cameraPathId": "flyover-overhead",
    "cameraLabel": "Overhead Flyover",
    "clips": [
      [
        "Standing_2H_Magic_Attack_04.fbx",
        "Standing 2H Magic Attack 04"
      ],
      [
        "Standing_Idle_02.fbx",
        "Standing Idle 02"
      ],
      [
        "Standing_Torch_Idle_02.fbx",
        "Standing Torch Idle 02"
      ],
      [
        "Standing_Torch_Turn_Left_90.fbx",
        "Standing Torch Turn Left 90"
      ]
    ]
  },
  {
    "id": "ex-cinema-20-curtain-call",
    "name": "Curtain Call",
    "category": "Cinema",
    "description": "Widescreen cinematic beat pairing taunt with turn right.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Taunt_3.fbx",
        "Taunt"
      ],
      [
        "Turn_Left_3.fbx",
        "Turn Left"
      ],
      [
        "Turn_Right.fbx",
        "Turn Right"
      ]
    ]
  },
  {
    "id": "ex-sports-01-pro-warmup",
    "name": "Pro Warmup",
    "category": "Sports",
    "description": "Athletic showcase progressing from air squat bent arms into baseball catcher.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Air_Squat_Bent_Arms.fbx",
        "Air Squat Bent Arms"
      ],
      [
        "Back_Squat_2.fbx",
        "Back Squat"
      ],
      [
        "Baseball_Bunt.fbx",
        "Baseball Bunt"
      ],
      [
        "Baseball_Catcher.fbx",
        "Baseball Catcher"
      ]
    ]
  },
  {
    "id": "ex-sports-02-baseline-rally",
    "name": "Baseline Rally",
    "category": "Sports",
    "description": "Athletic showcase progressing from baseball step up to bat into baseball walk out.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Baseball_Step_Up_To_Bat.fbx",
        "Baseball Step Up To Bat"
      ],
      [
        "Baseball_Walk_In.fbx",
        "Baseball Walk In"
      ],
      [
        "Baseball_Walk_Out.fbx",
        "Baseball Walk Out"
      ]
    ]
  },
  {
    "id": "ex-sports-03-stadium-sprint",
    "name": "Stadium Sprint",
    "category": "Sports",
    "description": "Athletic showcase progressing from dribble into flying bicycle kick.",
    "rigMode": "xbot",
    "cameraPathId": "bounce-in-34",
    "cameraLabel": "Bounce In",
    "clips": [
      [
        "Dribble_2.fbx",
        "Dribble"
      ],
      [
        "Flip_Kick_2.fbx",
        "Flip Kick"
      ],
      [
        "Flying_Bicycle_Kick.fbx",
        "Flying Bicycle Kick"
      ]
    ]
  },
  {
    "id": "ex-sports-04-overtime-push",
    "name": "Overtime Push",
    "category": "Sports",
    "description": "Athletic showcase progressing from goalie throw into goalkeeper drop kick.",
    "rigMode": "ybot",
    "cameraPathId": "bounce-hopping-arc",
    "cameraLabel": "Hopping Arc",
    "clips": [
      [
        "Goalie_Throw.fbx",
        "Goalie Throw"
      ],
      [
        "Goalkeeper_Directing_2.fbx",
        "Goalkeeper Directing"
      ],
      [
        "Goalkeeper_Diving_Save_2.fbx",
        "Goalkeeper Diving Save"
      ],
      [
        "Goalkeeper_Drop_Kick.fbx",
        "Goalkeeper Drop Kick"
      ]
    ]
  },
  {
    "id": "ex-sports-05-golden-boot",
    "name": "Golden Boot",
    "category": "Sports",
    "description": "Athletic showcase progressing from goalkeeper sidestep into golf drive setup.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Goalkeeper_Sidestep_2.fbx",
        "Goalkeeper Sidestep"
      ],
      [
        "Golf_Drive_2.fbx",
        "Golf Drive"
      ],
      [
        "Golf_Drive_Setup_2.fbx",
        "Golf Drive Setup"
      ]
    ]
  },
  {
    "id": "ex-sports-06-iron-conditioning",
    "name": "Iron Conditioning",
    "category": "Sports",
    "description": "Athletic showcase progressing from golf tee up into hurricane kick.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-high-angle",
    "cameraLabel": "High-Angle Orbit",
    "clips": [
      [
        "Golf_Tee_Up_2.fbx",
        "Golf Tee Up"
      ],
      [
        "Heavy_Weapon_Swing.fbx",
        "Heavy Weapon Swing"
      ],
      [
        "Hurricane_Kick.fbx",
        "Hurricane Kick"
      ]
    ]
  },
  {
    "id": "ex-sports-07-championship-swing",
    "name": "Championship Swing",
    "category": "Sports",
    "description": "Athletic showcase progressing from jog forward into jogging with box.",
    "rigMode": "ybot",
    "cameraPathId": "drone-diagonal-sweep",
    "cameraLabel": "Diagonal Drone Sweep",
    "clips": [
      [
        "Jog_Forward.fbx",
        "Jog Forward"
      ],
      [
        "Jog_Strafe_Right.fbx",
        "Jog Strafe Right"
      ],
      [
        "Jogging_Stumble.fbx",
        "Jogging Stumble"
      ],
      [
        "Jogging_With_Box.fbx",
        "Jogging With Box"
      ]
    ]
  },
  {
    "id": "ex-sports-08-gridiron-drive",
    "name": "Gridiron Drive",
    "category": "Sports",
    "description": "Athletic showcase progressing from kicking into mma kick.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-turntable-cuts",
    "cameraLabel": "4-Angle Showcase",
    "clips": [
      [
        "Kicking_10.fbx",
        "Kicking"
      ],
      [
        "Kneeing_Soccerball_2.fbx",
        "Kneeing Soccerball"
      ],
      [
        "Mma_Kick_2.fbx",
        "Mma Kick"
      ]
    ]
  },
  {
    "id": "ex-sports-09-track-hurdle",
    "name": "Track Hurdle",
    "category": "Sports",
    "description": "Athletic showcase progressing from rope swinging into scissor kick.",
    "rigMode": "xbot",
    "cameraPathId": "bounce-elastic-drop",
    "cameraLabel": "Elastic Drop-In",
    "clips": [
      [
        "Rope_Swinging.fbx",
        "Rope Swinging"
      ],
      [
        "Run_And_Throw_Grenade.fbx",
        "Run And Throw Grenade"
      ],
      [
        "Scissor_Kick.fbx",
        "Scissor Kick"
      ]
    ]
  },
  {
    "id": "ex-sports-10-power-circuit",
    "name": "Power Circuit",
    "category": "Sports",
    "description": "Athletic showcase progressing from soccer pass into spin flip kick.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-snap-closeup",
    "cameraLabel": "Snap Zoom Close-Up",
    "clips": [
      [
        "Soccer_Pass.fbx",
        "Soccer Pass"
      ],
      [
        "Soccer_Tackle_2.fbx",
        "Soccer Tackle"
      ],
      [
        "Soccer_Trip.fbx",
        "Soccer Trip"
      ],
      [
        "Spin_Flip_Kick.fbx",
        "Spin Flip Kick"
      ]
    ]
  },
  {
    "id": "ex-sports-11-goalie-reflex",
    "name": "Goalie Reflex",
    "category": "Sports",
    "description": "Athletic showcase progressing from sprint left into sprint turn.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Sprint_Left.fbx",
        "Sprint Left"
      ],
      [
        "Sprint_To_Wall_Climb.fbx",
        "Sprint To Wall Climb"
      ],
      [
        "Sprint_Turn.fbx",
        "Sprint Turn"
      ]
    ]
  },
  {
    "id": "ex-sports-12-fast-break",
    "name": "Fast Break",
    "category": "Sports",
    "description": "Athletic showcase progressing from start plank into swing dancing.",
    "rigMode": "xbot",
    "cameraPathId": "drone-lateral-pass",
    "cameraLabel": "Lateral Tracking Pass",
    "clips": [
      [
        "Start_Plank.fbx",
        "Start Plank"
      ],
      [
        "Strike_Foward_Jog.fbx",
        "Strike Foward Jog"
      ],
      [
        "Swing_Dancing_2.fbx",
        "Swing Dancing"
      ]
    ]
  },
  {
    "id": "ex-sports-13-pitcher-mound",
    "name": "Pitcher Mound",
    "category": "Sports",
    "description": "Athletic showcase progressing from throwing dice into baseball hit.",
    "rigMode": "ybot",
    "cameraPathId": "bounce-in-34",
    "cameraLabel": "Bounce In",
    "clips": [
      [
        "Throwing_Dice.fbx",
        "Throwing Dice"
      ],
      [
        "Warming_Up.fbx",
        "Warming Up"
      ],
      [
        "Back_Squat_3.fbx",
        "Back Squat"
      ],
      [
        "Baseball_Hit_3.fbx",
        "Baseball Hit"
      ]
    ]
  },
  {
    "id": "ex-sports-14-corner-kick",
    "name": "Corner Kick",
    "category": "Sports",
    "description": "Athletic showcase progressing from boxing into goalkeeper body block.",
    "rigMode": "mannequin",
    "cameraPathId": "bounce-hopping-arc",
    "cameraLabel": "Hopping Arc",
    "clips": [
      [
        "Boxing_4.fbx",
        "Boxing"
      ],
      [
        "Dribble.fbx",
        "Dribble"
      ],
      [
        "Goalkeeper_Body_Block_3.fbx",
        "Goalkeeper Body Block"
      ]
    ]
  },
  {
    "id": "ex-sports-15-core-blitz",
    "name": "Core Blitz",
    "category": "Sports",
    "description": "Athletic showcase progressing from goalkeeper catch into goalkeeper diving save.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Goalkeeper_Catch_3.fbx",
        "Goalkeeper Catch"
      ],
      [
        "Goalkeeper_Directing.fbx",
        "Goalkeeper Directing"
      ],
      [
        "Goalkeeper_Diving_Save.fbx",
        "Goalkeeper Diving Save"
      ]
    ]
  },
  {
    "id": "ex-sports-16-ring-cardio",
    "name": "Ring Cardio",
    "category": "Sports",
    "description": "Athletic showcase progressing from golf chip into golf pre-putt.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-high-angle",
    "cameraLabel": "High-Angle Orbit",
    "clips": [
      [
        "Golf_Chip_5.fbx",
        "Golf Chip"
      ],
      [
        "Golf_Drive_4.fbx",
        "Golf Drive"
      ],
      [
        "Golf_Drive_Setup.fbx",
        "Golf Drive Setup"
      ],
      [
        "Golf_Pre-Putt.fbx",
        "Golf Pre-Putt"
      ]
    ]
  },
  {
    "id": "ex-sports-17-medal-finish",
    "name": "Medal Finish",
    "category": "Sports",
    "description": "Athletic showcase progressing from golf putt into golf tee up.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-diagonal-sweep",
    "cameraLabel": "Diagonal Drone Sweep",
    "clips": [
      [
        "Golf_Putt_4.fbx",
        "Golf Putt"
      ],
      [
        "Golf_Putt_Victory.fbx",
        "Golf Putt Victory"
      ],
      [
        "Golf_Tee_Up.fbx",
        "Golf Tee Up"
      ]
    ]
  },
  {
    "id": "ex-sports-18-training-camp",
    "name": "Training Camp",
    "category": "Sports",
    "description": "Athletic showcase progressing from kettlebell swing into kicking.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-turntable-cuts",
    "cameraLabel": "4-Angle Showcase",
    "clips": [
      [
        "Kettlebell_Swing.fbx",
        "Kettlebell Swing"
      ],
      [
        "Kick_To_The_Groin_4.fbx",
        "Kick To The Groin"
      ],
      [
        "Kicking_11.fbx",
        "Kicking"
      ]
    ]
  },
  {
    "id": "ex-sports-19-combine-test",
    "name": "Combine Test",
    "category": "Sports",
    "description": "Athletic showcase progressing from kicking into overhead squat.",
    "rigMode": "ybot",
    "cameraPathId": "bounce-elastic-drop",
    "cameraLabel": "Elastic Drop-In",
    "clips": [
      [
        "Kicking_8.fbx",
        "Kicking"
      ],
      [
        "Kneeing_Soccerball.fbx",
        "Kneeing Soccerball"
      ],
      [
        "Mma_Kick_3.fbx",
        "Mma Kick"
      ],
      [
        "Overhead_Squat.fbx",
        "Overhead Squat"
      ]
    ]
  },
  {
    "id": "ex-sports-20-podium-salute",
    "name": "Podium Salute",
    "category": "Sports",
    "description": "Athletic showcase progressing from soccer tackle into standing melee attack kick ver. 2.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-snap-closeup",
    "cameraLabel": "Snap Zoom Close-Up",
    "clips": [
      [
        "Soccer_Tackle_3.fbx",
        "Soccer Tackle"
      ],
      [
        "Stall_Soccerball_4.fbx",
        "Stall Soccerball"
      ],
      [
        "Standing_Melee_Attack_Kick_Ver._2.fbx",
        "Standing Melee Attack Kick Ver. 2"
      ]
    ]
  },
  {
    "id": "ex-horror-01-patient-zero",
    "name": "Patient Zero",
    "category": "Horror",
    "description": "Eerie horror progression moving from annoyed head shake into body block.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-vertigo-dolly",
    "cameraLabel": "Vertigo Dolly Zoom",
    "clips": [
      [
        "Annoyed_Head_Shake.fbx",
        "Annoyed Head Shake"
      ],
      [
        "Big_Kidney_Hit.fbx",
        "Big Kidney Hit"
      ],
      [
        "Big_Stomach_Hit.fbx",
        "Big Stomach Hit"
      ],
      [
        "Body_Block.fbx",
        "Body Block"
      ]
    ]
  },
  {
    "id": "ex-horror-02-dead-corridor",
    "name": "Dead Corridor",
    "category": "Horror",
    "description": "Eerie horror progression moving from crawl backwards into crouch death.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Crawl_Backwards.fbx",
        "Crawl Backwards"
      ],
      [
        "Crawling.fbx",
        "Crawling"
      ],
      [
        "Crouch_Death.fbx",
        "Crouch Death"
      ]
    ]
  },
  {
    "id": "ex-horror-03-basement-crawl",
    "name": "Basement Crawl",
    "category": "Horror",
    "description": "Eerie horror progression moving from death from right into dying.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-slow-push",
    "cameraLabel": "Slow Push-In",
    "clips": [
      [
        "Death_From_Right.fbx",
        "Death From Right"
      ],
      [
        "Death.fbx",
        "Death"
      ],
      [
        "Dying_10.fbx",
        "Dying"
      ]
    ]
  },
  {
    "id": "ex-horror-04-midnight-stalker",
    "name": "Midnight Stalker",
    "category": "Horror",
    "description": "Eerie horror progression moving from fall a loop into fallen idle.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Fall_A_Loop.fbx",
        "Fall A Loop"
      ],
      [
        "Fall_Flat.fbx",
        "Fall Flat"
      ],
      [
        "Fall_Over.fbx",
        "Fall Over"
      ],
      [
        "Fallen_Idle.fbx",
        "Fallen Idle"
      ]
    ]
  },
  {
    "id": "ex-horror-05-broken-signal",
    "name": "Broken Signal",
    "category": "Horror",
    "description": "Eerie horror progression moving from falling down into falling idle.",
    "rigMode": "mannequin",
    "cameraPathId": "bounce-whip-reveal",
    "cameraLabel": "Whip-Bounce Reveal",
    "clips": [
      [
        "Falling_Down.fbx",
        "Falling Down"
      ],
      [
        "Falling_From_Losing_Balance.fbx",
        "Falling From Losing Balance"
      ],
      [
        "Falling_Idle.fbx",
        "Falling Idle"
      ]
    ]
  },
  {
    "id": "ex-horror-06-plague-shift",
    "name": "Plague Shift",
    "category": "Horror",
    "description": "Eerie horror progression moving from flying back death into hit to head.",
    "rigMode": "ybot",
    "cameraPathId": "helix-corkscrew-in",
    "cameraLabel": "Corkscrew Zoom In",
    "clips": [
      [
        "Flying_Back_Death.fbx",
        "Flying Back Death"
      ],
      [
        "Hit_To_Body_2.fbx",
        "Hit To Body"
      ],
      [
        "Hit_To_Head.fbx",
        "Hit To Head"
      ]
    ]
  },
  {
    "id": "ex-horror-07-tomb-awakening",
    "name": "Tomb Awakening",
    "category": "Horror",
    "description": "Eerie horror progression moving from injured hurting idle into injured run backwards.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Injured_Hurting_Idle.fbx",
        "Injured Hurting Idle"
      ],
      [
        "Injured_Run_Backwards_Left_Turn.fbx",
        "Injured Run Backwards Left Turn"
      ],
      [
        "Injured_Run_Backwards_Right_Turn.fbx",
        "Injured Run Backwards Right Turn"
      ],
      [
        "Injured_Run_Backwards.fbx",
        "Injured Run Backwards"
      ]
    ]
  },
  {
    "id": "ex-horror-08-hollow-scream",
    "name": "Hollow Scream",
    "category": "Horror",
    "description": "Eerie horror progression moving from injured run right turn into injured turn left.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Injured_Run_Right_Turn.fbx",
        "Injured Run Right Turn"
      ],
      [
        "Injured_Stumble_Idle.fbx",
        "Injured Stumble Idle"
      ],
      [
        "Injured_Turn_Left.fbx",
        "Injured Turn Left"
      ]
    ]
  },
  {
    "id": "ex-horror-09-cursed-ward",
    "name": "Cursed Ward",
    "category": "Horror",
    "description": "Eerie horror progression moving from injured walk left turn into kidney hit.",
    "rigMode": "ybot",
    "cameraPathId": "flyover-overhead",
    "cameraLabel": "Overhead Flyover",
    "clips": [
      [
        "Injured_Walk_Left_Turn.fbx",
        "Injured Walk Left Turn"
      ],
      [
        "Injured_Wave_Idle.fbx",
        "Injured Wave Idle"
      ],
      [
        "Kidney_Hit.fbx",
        "Kidney Hit"
      ]
    ]
  },
  {
    "id": "ex-horror-10-last-breath",
    "name": "Last Breath",
    "category": "Horror",
    "description": "Eerie horror progression moving from moving backward in crawl position into rifle death.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Moving_Backward_In_Crawl_Position.fbx",
        "Moving Backward In Crawl Position"
      ],
      [
        "Prone_Death.fbx",
        "Prone Death"
      ],
      [
        "Receive_Stomach_Uppercut.fbx",
        "Receive Stomach Uppercut"
      ],
      [
        "Rifle_Death.fbx",
        "Rifle Death"
      ]
    ]
  },
  {
    "id": "ex-horror-11-infectious-rush",
    "name": "Infectious Rush",
    "category": "Horror",
    "description": "Eerie horror progression moving from scared into standing aim recoil.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-vertigo-dolly",
    "cameraLabel": "Vertigo Dolly Zoom",
    "clips": [
      [
        "Scared.fbx",
        "Scared"
      ],
      [
        "Shoulder_Hit_And_Fall.fbx",
        "Shoulder Hit And Fall"
      ],
      [
        "Standing_Aim_Recoil.fbx",
        "Standing Aim Recoil"
      ]
    ]
  },
  {
    "id": "ex-horror-12-dark-cellar",
    "name": "Dark Cellar",
    "category": "Horror",
    "description": "Eerie horror progression moving from standing death left 01 into standing react death left.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-dutch-roll",
    "cameraLabel": "Dutch Roll Sweep",
    "clips": [
      [
        "Standing_Death_Left_01.fbx",
        "Standing Death Left 01"
      ],
      [
        "Standing_React_Death_Forward.fbx",
        "Standing React Death Forward"
      ],
      [
        "Standing_React_Death_Left.fbx",
        "Standing React Death Left"
      ]
    ]
  },
  {
    "id": "ex-horror-13-ravaged-stagger",
    "name": "Ravaged Stagger",
    "category": "Horror",
    "description": "Eerie horror progression moving from sweep fall into walking to dying.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-slow-push",
    "cameraLabel": "Slow Push-In",
    "clips": [
      [
        "Sweep_Fall.fbx",
        "Sweep Fall"
      ],
      [
        "Two_Handed_Sword_Death_2.fbx",
        "Two Handed Sword Death"
      ],
      [
        "Vampiric_Bite.fbx",
        "Vampiric Bite"
      ],
      [
        "Walking_To_Dying_2.fbx",
        "Walking To Dying"
      ]
    ]
  },
  {
    "id": "ex-horror-14-silent-bite",
    "name": "Silent Bite",
    "category": "Horror",
    "description": "Eerie horror progression moving from zombie attack into zombie dying.",
    "rigMode": "mannequin",
    "cameraPathId": "orbit-low-angle",
    "cameraLabel": "Low-Angle Orbit",
    "clips": [
      [
        "Zombie_Attack_2.fbx",
        "Zombie Attack"
      ],
      [
        "Zombie_Death.fbx",
        "Zombie Death"
      ],
      [
        "Zombie_Dying.fbx",
        "Zombie Dying"
      ]
    ]
  },
  {
    "id": "ex-horror-15-red-fog-panic",
    "name": "Red Fog Panic",
    "category": "Horror",
    "description": "Eerie horror progression moving from zombie neck bite into zombie running.",
    "rigMode": "ybot",
    "cameraPathId": "bounce-whip-reveal",
    "cameraLabel": "Whip-Bounce Reveal",
    "clips": [
      [
        "Zombie_Neck_Bite.fbx",
        "Zombie Neck Bite"
      ],
      [
        "Zombie_Run.fbx",
        "Zombie Run"
      ],
      [
        "Zombie_Running.fbx",
        "Zombie Running"
      ]
    ]
  },
  {
    "id": "ex-horror-16-fractured-escape",
    "name": "Fractured Escape",
    "category": "Horror",
    "description": "Eerie horror progression moving from zombie stumbling into body jab cross.",
    "rigMode": "xbot",
    "cameraPathId": "helix-corkscrew-in",
    "cameraLabel": "Corkscrew Zoom In",
    "clips": [
      [
        "Zombie_Stumbling.fbx",
        "Zombie Stumbling"
      ],
      [
        "Zombie_Walk.fbx",
        "Zombie Walk"
      ],
      [
        "Big_Hit_To_Head_3.fbx",
        "Big Hit To Head"
      ],
      [
        "Body_Jab_Cross_3.fbx",
        "Body Jab Cross"
      ]
    ]
  },
  {
    "id": "ex-horror-17-ghoul-ambush",
    "name": "Ghoul Ambush",
    "category": "Horror",
    "description": "Eerie horror progression moving from dying into falling back death.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Dying_2.fbx",
        "Dying"
      ],
      [
        "Falling_3.fbx",
        "Falling"
      ],
      [
        "Falling_Back_Death.fbx",
        "Falling Back Death"
      ]
    ]
  },
  {
    "id": "ex-horror-18-fading-pulse",
    "name": "Fading Pulse",
    "category": "Horror",
    "description": "Eerie horror progression moving from dying into falling into pool.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Dying.fbx",
        "Dying"
      ],
      [
        "Falling_Back_Death.fbx",
        "Falling Back Death"
      ],
      [
        "Falling_Into_Pool.fbx",
        "Falling Into Pool"
      ]
    ]
  },
  {
    "id": "ex-horror-19-blood-moon-rise",
    "name": "Blood Moon Rise",
    "category": "Horror",
    "description": "Eerie horror progression moving from goalkeeper body block into light hit to head.",
    "rigMode": "xbot",
    "cameraPathId": "flyover-overhead",
    "cameraLabel": "Overhead Flyover",
    "clips": [
      [
        "Goalkeeper_Body_Block.fbx",
        "Goalkeeper Body Block"
      ],
      [
        "Hit_To_Body_4.fbx",
        "Hit To Body"
      ],
      [
        "Injured_Walk.fbx",
        "Injured Walk"
      ],
      [
        "Light_Hit_To_Head_3.fbx",
        "Light Hit To Head"
      ]
    ]
  },
  {
    "id": "ex-horror-20-no-way-out",
    "name": "No Way Out",
    "category": "Horror",
    "description": "Eerie horror progression moving from light hit to head into standing death left 02.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Light_Hit_To_Head.fbx",
        "Light Hit To Head"
      ],
      [
        "Standing_Death_Forward_02.fbx",
        "Standing Death Forward 02"
      ],
      [
        "Standing_Death_Left_02.fbx",
        "Standing Death Left 02"
      ]
    ]
  },
  {
    "id": "ex-drama-01-broken-promise",
    "name": "Broken Promise",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from angry gesture to brutal to happy walking.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-turntable-cuts",
    "cameraLabel": "4-Angle Showcase",
    "clips": [
      [
        "Angry_Gesture_2.fbx",
        "Angry Gesture"
      ],
      [
        "Annoyed_Head_Shake.fbx",
        "Annoyed Head Shake"
      ],
      [
        "Arm_Gesture.fbx",
        "Arm Gesture"
      ],
      [
        "Brutal_To_Happy_Walking.fbx",
        "Brutal To Happy Walking"
      ]
    ]
  },
  {
    "id": "ex-drama-02-the-confession",
    "name": "The Confession",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from cheering while sitting to crying.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-slow-push",
    "cameraLabel": "Slow Push-In",
    "clips": [
      [
        "Cheering_While_Sitting_2.fbx",
        "Cheering While Sitting"
      ],
      [
        "Crouch_Look_Around_Corner.fbx",
        "Crouch Look Around Corner"
      ],
      [
        "Crying.fbx",
        "Crying"
      ]
    ]
  },
  {
    "id": "ex-drama-03-crossroads-talk",
    "name": "Crossroads Talk",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from defeated to elbow punching.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-slow-hero",
    "cameraLabel": "Hero 180° Arc",
    "clips": [
      [
        "Defeated.fbx",
        "Defeated"
      ],
      [
        "Elbow_Punch.fbx",
        "Elbow Punch"
      ],
      [
        "Elbow_Punching.fbx",
        "Elbow Punching"
      ]
    ]
  },
  {
    "id": "ex-drama-04-quiet-grief",
    "name": "Quiet Grief",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from happy hand gesture to happy walk.",
    "rigMode": "xbot",
    "cameraPathId": "dramatic-s-curve",
    "cameraLabel": "S-Curve Showcase",
    "clips": [
      [
        "Happy_Hand_Gesture.fbx",
        "Happy Hand Gesture"
      ],
      [
        "Happy_Walk_Backward.fbx",
        "Happy Walk Backward"
      ],
      [
        "Happy_Walk_Forward_Arc_Left.fbx",
        "Happy Walk Forward Arc Left"
      ],
      [
        "Happy_Walk.fbx",
        "Happy Walk"
      ]
    ]
  },
  {
    "id": "ex-drama-05-sudden-news",
    "name": "Sudden News",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from hard head nod to injured wave idle.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Hard_Head_Nod.fbx",
        "Hard Head Nod"
      ],
      [
        "Illegal_Elbow_Punch_2.fbx",
        "Illegal Elbow Punch"
      ],
      [
        "Injured_Wave_Idle.fbx",
        "Injured Wave Idle"
      ]
    ]
  },
  {
    "id": "ex-drama-06-boardroom-clash",
    "name": "Boardroom Clash",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from laughing to lengthy head nod.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Laughing.fbx",
        "Laughing"
      ],
      [
        "Laying_Shrugging.fbx",
        "Laying Shrugging"
      ],
      [
        "Lengthy_Head_Nod.fbx",
        "Lengthy Head Nod"
      ]
    ]
  },
  {
    "id": "ex-drama-07-late-apology",
    "name": "Late Apology",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from nervously look around to pointing gesture.",
    "rigMode": "xbot",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Nervously_Look_Around.fbx",
        "Nervously Look Around"
      ],
      [
        "Pointing_2.fbx",
        "Pointing"
      ],
      [
        "Pointing_Forward.fbx",
        "Pointing Forward"
      ],
      [
        "Pointing_Gesture_2.fbx",
        "Pointing Gesture"
      ]
    ]
  },
  {
    "id": "ex-drama-08-joyful-reunion",
    "name": "Joyful Reunion",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from punch to elbow combo to relieved sigh.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Punch_To_Elbow_Combo.fbx",
        "Punch To Elbow Combo"
      ],
      [
        "Rejected.fbx",
        "Rejected"
      ],
      [
        "Relieved_Sigh.fbx",
        "Relieved Sigh"
      ]
    ]
  },
  {
    "id": "ex-drama-09-final-verdict",
    "name": "Final Verdict",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from salute to sitting and pointing.",
    "rigMode": "ybot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Salute.fbx",
        "Salute"
      ],
      [
        "Shrugging.fbx",
        "Shrugging"
      ],
      [
        "Sitting_And_Pointing.fbx",
        "Sitting And Pointing"
      ]
    ]
  },
  {
    "id": "ex-drama-10-tears-at-dawn",
    "name": "Tears at Dawn",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from sitting laughing to standing clap.",
    "rigMode": "xbot",
    "cameraPathId": "drone-reveal-rise",
    "cameraLabel": "Drone Reveal Rise",
    "clips": [
      [
        "Sitting_Laughing.fbx",
        "Sitting Laughing"
      ],
      [
        "Standing_Arguing_2.fbx",
        "Standing Arguing"
      ],
      [
        "Standing_Cheering_2.fbx",
        "Standing Cheering"
      ],
      [
        "Standing_Clap_2.fbx",
        "Standing Clap"
      ]
    ]
  },
  {
    "id": "ex-drama-11-heated-call",
    "name": "Heated Call",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from standing equip bow to stroke hand gesture.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-turntable-cuts",
    "cameraLabel": "4-Angle Showcase",
    "clips": [
      [
        "Standing_Equip_Bow.fbx",
        "Standing Equip Bow"
      ],
      [
        "Standing_Yell_2.fbx",
        "Standing Yell"
      ],
      [
        "Stroke_Hand_Gesture.fbx",
        "Stroke Hand Gesture"
      ]
    ]
  },
  {
    "id": "ex-drama-12-open-arms",
    "name": "Open Arms",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from strong gesture to talking at watercooler.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-slow-push",
    "cameraLabel": "Slow Push-In",
    "clips": [
      [
        "Strong_Gesture.fbx",
        "Strong Gesture"
      ],
      [
        "Talking_2.fbx",
        "Talking"
      ],
      [
        "Talking_At_Watercooler.fbx",
        "Talking At Watercooler"
      ]
    ]
  },
  {
    "id": "ex-drama-13-cold-shoulder",
    "name": "Cold Shoulder",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from talking phone pacing to thoughtful head shake.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-slow-hero",
    "cameraLabel": "Hero 180° Arc",
    "clips": [
      [
        "Talking_Phone_Pacing.fbx",
        "Talking Phone Pacing"
      ],
      [
        "Thinking.fbx",
        "Thinking"
      ],
      [
        "Thoughtful_Head_Nod.fbx",
        "Thoughtful Head Nod"
      ],
      [
        "Thoughtful_Head_Shake.fbx",
        "Thoughtful Head Shake"
      ]
    ]
  },
  {
    "id": "ex-drama-14-moment-of-doubt",
    "name": "Moment of Doubt",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from waving gesture to yelling while standing.",
    "rigMode": "mannequin",
    "cameraPathId": "dramatic-s-curve",
    "cameraLabel": "S-Curve Showcase",
    "clips": [
      [
        "Waving_Gesture.fbx",
        "Waving Gesture"
      ],
      [
        "Yelling_Out.fbx",
        "Yelling Out"
      ],
      [
        "Yelling_While_Standing_2.fbx",
        "Yelling While Standing"
      ]
    ]
  },
  {
    "id": "ex-drama-15-second-chance",
    "name": "Second Chance",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from angry gesture to cheering.",
    "rigMode": "ybot",
    "cameraPathId": "zoom-pull-reveal",
    "cameraLabel": "Pull-Back Reveal",
    "clips": [
      [
        "Angry_Gesture.fbx",
        "Angry Gesture"
      ],
      [
        "Cheering_While_Sitting.fbx",
        "Cheering While Sitting"
      ],
      [
        "Cheering.fbx",
        "Cheering"
      ]
    ]
  },
  {
    "id": "ex-drama-16-unspoken-truth",
    "name": "Unspoken Truth",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from defeat idle to look around.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-pendulum",
    "cameraLabel": "Pendulum Orbit",
    "clips": [
      [
        "Defeat_Idle.fbx",
        "Defeat Idle"
      ],
      [
        "Happy_Idle.fbx",
        "Happy Idle"
      ],
      [
        "Illegal_Elbow_Punch_3.fbx",
        "Illegal Elbow Punch"
      ],
      [
        "Look_Around_3.fbx",
        "Look Around"
      ]
    ]
  },
  {
    "id": "ex-drama-17-public-stand",
    "name": "Public Stand",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from look around to praying.",
    "rigMode": "mannequin",
    "cameraPathId": "zoom-telephoto-pan",
    "cameraLabel": "Telephoto Pan-In",
    "clips": [
      [
        "Look_Around.fbx",
        "Look Around"
      ],
      [
        "Pointing.fbx",
        "Pointing"
      ],
      [
        "Praying_3.fbx",
        "Praying"
      ]
    ]
  },
  {
    "id": "ex-drama-18-parting-gesture",
    "name": "Parting Gesture",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from praying to sitting clap.",
    "rigMode": "ybot",
    "cameraPathId": "dramatic-crane-up",
    "cameraLabel": "Crane Up & Tilt",
    "clips": [
      [
        "Praying.fbx",
        "Praying"
      ],
      [
        "Sitting_Angry_3.fbx",
        "Sitting Angry"
      ],
      [
        "Sitting_Clap_3.fbx",
        "Sitting Clap"
      ]
    ]
  },
  {
    "id": "ex-drama-19-standing-ovation",
    "name": "Standing Ovation",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from sitting clap to standing cheering.",
    "rigMode": "xbot",
    "cameraPathId": "orbit-classic-360",
    "cameraLabel": "Classic 360° Orbit",
    "clips": [
      [
        "Sitting_Clap_5.fbx",
        "Sitting Clap"
      ],
      [
        "Sitting_Talking.fbx",
        "Sitting Talking"
      ],
      [
        "Sitting_Yell_3.fbx",
        "Sitting Yell"
      ],
      [
        "Standing_Cheering.fbx",
        "Standing Cheering"
      ]
    ]
  },
  {
    "id": "ex-drama-20-closing-chapter",
    "name": "Closing Chapter",
    "category": "Drama",
    "description": "Character-driven dramatic beat shifting from sitting yell to standing clap.",
    "rigMode": "mannequin",
    "cameraPathId": "drone-reveal-rise",
    "cameraLabel": "Drone Reveal Rise",
    "clips": [
      [
        "Sitting_Yell_6.fbx",
        "Sitting Yell"
      ],
      [
        "Standing_Cheering.fbx",
        "Standing Cheering"
      ],
      [
        "Standing_Clap_3.fbx",
        "Standing Clap"
      ]
    ]
  }
];
