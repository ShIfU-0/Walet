extends AnimatedSprite2D

@export var json_path: String = "res://assets/neurogula/neurogula.json"
@export var texture_path: String = "res://assets/neurogula/neurogula_spritesheet.png"

func _ready() -> void:
	_load_from_json()
	play("idle")

func _load_from_json() -> void:
	var file := FileAccess.open(json_path, FileAccess.READ)
	if file == null:
		push_error("No se pudo abrir el JSON: %s" % json_path)
		return
	var data := JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		push_error("JSON inválido en %s" % json_path)
		return

	var sprite_dict: Dictionary = data.get("sprite", {})
	var frame_w: int = int(sprite_dict.get("frameSize", {}).get("w", 64))
	var frame_h: int = int(sprite_dict.get("frameSize", {}).get("h", 64))
	var frames_list: Array = sprite_dict.get("frames", [])
	var animations: Dictionary = sprite_dict.get("animations", {})

	# Cargar textura
	var tex: Texture2D = load(texture_path)
	if tex == null:
		push_error("No se pudo cargar la textura: %s" % texture_path)
		return

	# Construir SpriteFrames a partir de spritesheet horizontal
	var frames := SpriteFrames.new()
	for i in range(frames_list.size()):
		var region := Rect2(i * frame_w, 0, frame_w, frame_h)
		var img := tex.get_image()
		var sub := Image.create(frame_w, frame_h, false, img.get_format())
		sub.blit_rect(img, region, Vector2i(0, 0))
		var sub_tex := ImageTexture.create_from_image(sub)
		frames.add_frame("__raw__", sub_tex)

	# Crear animaciones
	for anim_name in animations.keys():
		var a: Dictionary = animations[anim_name]
		var anim_frames: Array = a.get("frames", [])
		var fps: float = float(a.get("fps", 6))
		var loop: bool = bool(a.get("loop", true))
		frames.add_animation(anim_name)
		frames.set_animation_speed(anim_name, fps)
		frames.set_animation_loop(anim_name, loop)
		for f in anim_frames:
			var idx := int(f)
			frames.add_frame(anim_name, frames.get_frame_texture("__raw__", idx))

	# Asignar y limpiar colección temporal
	frames.remove_animation("__raw__")
	self.frames = frames
