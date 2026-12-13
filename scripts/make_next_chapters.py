"""Original follow-on exercises, validated with python-chess."""
import chess,json,pathlib
OUT=pathlib.Path(__file__).resolve().parents[1]/'dist'
items=[]
def add(title,chapter,placement,move,goal,prompt,hints,why):
 b=chess.Board(None)
 for token in placement.split(): b.set_piece_at(chess.parse_square(token[:2]),chess.Piece.from_symbol(token[2]))
 b.turn=chess.WHITE
 assert b.is_valid(),(title,b.status())
 m=chess.Move.from_uci(move);assert m in b.legal_moves,title
 legal=[]
 for lm in list(b.legal_moves):
  san=b.san(lm);b.push(lm);legal.append(dict(uci=lm.uci(),san=san,fen=b.fen(),mate=b.is_checkmate(),check=b.is_check()));b.pop()
 state=dict(fen=b.fen(),legal=legal,answer=move,san=b.san(m));b.push(m)
 items.append(dict(id=22+len(items),title=title,chapter=chapter,states=[state],final=b.fen(),goal='practice',goalText=goal,prompt=prompt,hints=hints,why=why,wrong='That move is legal. '+goal,source='Original follow-on exercise for Arlan; position and all moves verified with python-chess.'))
add('Notice the bishop check',5,'d1K g8k g4b f2N','f2g4','Capture the checking bishop!','Before making your own plan, check your king. The bishop on g4 attacks your king along a diagonal. Your knight can remove the danger.',['Trace the diagonal from g4 to d1.','The knight on f2 can capture g4.'],'You spotted check and captured the attacker. King safety comes before winning other pieces.')
add('Notice the knight check',5,'g1K g8k e2n e1R','e1e2','Capture the checking knight!','A knight checks your king from e2. You cannot block a knight check. Look for a way to capture the knight.',['The knight on e2 attacks g1.','Your rook can go one square forward.'],'A knight jumps over pieces, so blocking does not help. Your rook captures the checking knight.')
add('Close the open file',5,'e1K g8k e8r d3B','d3e2','Block the check with your bishop!','The rook attacks your king down the e-file. Put your bishop between the rook and your king.',['Look at the squares between e8 and e1.','Your bishop can reach e2.'],'You noticed the rook threat and blocked its line. A sliding piece cannot attack through another piece.')
add('Stop the queen’s diagonal',5,'e1K g8k h4q g2P','g2g3','Block the check with your pawn!','The queen checks along h4, g3, f2, e1. Use your g-pawn to close that diagonal.',['Find an empty square on the checking diagonal.','Move the g2 pawn one step.'],'The pawn on g3 blocks the diagonal. Always trace an enemy queen’s lines before moving.')
add('Rescue your rook',6,'g1K g8k a4R c6b e5N','e5c6','Capture the bishop with your knight!','The bishop on c6 attacks your rook on a4. You can save the rook by removing its attacker.',['Trace c6 to b5 to a4.','Your knight on e5 can jump to c6.'],'Saving a piece does not always mean moving it. Your knight removes the bishop that threatened your rook.')
add('Rescue your queen',6,'g1K g8k d4Q d8r g5B','g5d8','Capture the rook with your bishop!','The rook on d8 attacks your queen down the d-file. Your bishop has a diagonal path to that rook.',['Follow the diagonal from g5.','The bishop can travel through f6 and e7 to d8.'],'Your bishop captures the attacker and your queen stays safe. Look at what all your pieces can do.')
add('Rescue your knight',6,'g1K g8k d4N c5p b4B','b4c5','Capture the pawn with your bishop!','The black pawn on c5 attacks your knight on d4. Find the bishop capture that removes the threat.',['Black pawns capture diagonally toward rank 1.','The bishop on b4 can capture c5.'],'Small pawns can threaten valuable pieces. Your bishop removes the pawn before it can take your knight.')
add('Rescue your bishop',6,'g1K h8k c4B e5n f4P','f4e5','Capture the knight with your pawn!','The knight on e5 attacks your bishop on c4. Your f-pawn can capture the attacker diagonally.',['White pawns capture toward rank 8.','The pawn on f4 can capture e5.'],'A pawn can protect a more valuable piece by capturing its attacker. Check pawn captures as well as piece moves.')
add('A knight for a rook',7,'g1K g8k c3N d5r','c3d5','Capture the rook with your knight!','A knight is worth about 3 points and a rook about 5. Find the knight capture that wins the more valuable piece.',['The rook is on d5.','Jump from c3 to d5.'],'Your knight wins a rook. Piece values help you compare trades, but always check whether your king is safe.')
add('Count the whole exchange',7,'g1K g8k c4B f7r','c4f7','Capture the rook with your bishop!','A bishop is about 3 points and a rook about 5. Even if the black king then captures your bishop, you have traded 3 points for 5.',['Look along the diagonal from c4.','The bishop can capture f7 with check.'],'You gain a rook worth 5 and may give up a bishop worth 3. That exchange gains about 2 points. Count both captures, not only the first.')
add('A pawn wins a knight',7,'g1K g8k e4P d5n','e4d5','Capture the knight with your pawn!','A pawn is about 1 point and a knight about 3. Your pawn can capture diagonally to win the knight.',['The knight is diagonally ahead of your pawn.','Capture from e4 to d5.'],'Your pawn takes a knight. When writing a pawn capture, use its starting file, then x, then the destination: exd5.')
add('A rook wins a queen',7,'g1K g8k a1R a7q','a1a7','Capture the queen with your rook!','A rook is about 5 points and a queen about 9. The a-file is clear. Find the valuable capture.',['Look all the way up the a-file.','Your rook can capture a7.'],'Your rook wins the queen. Before choosing a capture, check the whole path and look for possible recaptures.')
add('Promote your passed pawn',8,'g1K a8k e7P','e7e8q','Promote your pawn to a queen!','Your pawn has no enemy pawn blocking its path. Move to the last rank and choose a queen. Write =Q for promotion.',['White pawns promote on rank 8.','Write e8=Q+ because the new queen also gives check.'],'A passed pawn can become a queen. The notation e8=Q+ shows the destination, promotion, and check.')
add('Capture and promote',8,'g1K a8k g7P h8r','g7h8q','Capture the rook and promote to a queen!','Your pawn can capture diagonally onto h8 and become a queen in the same move.',['The rook is diagonally ahead of your pawn.','Write gxh8=Q+ to capture, promote, and give check.'],'A pawn can promote by capturing. Your new queen replaces the pawn on the square where it lands.')
add('Use your king in the ending',8,'e4K a8k d5p','e4d5','Capture the undefended pawn with your king!','With few pieces left, your king can help. The pawn on d5 has no defender, so your king can safely capture it.',['A king moves one square in any direction.','Check that no black piece attacks d5.'],'In an ending, an active king can capture pawns. Always check that its destination is safe.')
add('A pawn race with check',8,'f1K a8k e7P h2p','e7e8q','Promote with check before Black can promote!','Both pawns are close to promotion. Your e-pawn can promote with check, making Black answer the check first.',['Look at the line from e8 to a8.','Write e8=Q+ to promote and check.'],'A promotion with check gains time. Black must answer the check before moving the h-pawn.')
# A fifth teaching theme in each part.
add('Notice the pawn check',5,'e4K a8k d5p','e4d5','Capture the checking pawn with your king!','The pawn on d5 attacks your king diagonally. It has no defender. Capture it safely.',['Look at the pawn’s two diagonal attacks.','The king can capture the undefended checking pawn.'],'Pawns attack diagonally, not straight ahead. Your king can capture a checking pawn only when its square is safe.')
add('Move your queen to safety',6,'g1K g8k d4Q d8r','d4c3','Move your queen to c3!','The rook attacks your queen along the d-file. Move the queen to c3, away from that file.',['An attacked piece can escape instead of capturing.','Check that c3 is not attacked by the rook.'],'Moving away is another way to save a piece. Check the destination before you move.')
add('A bishop wins a queen',7,'g1K h8k c4B f7q','c4f7','Capture the queen with your bishop!','A bishop is about 3 points and a queen about 9. Look along the bishop’s diagonal for a valuable capture.',['The queen stands on f7.','Trace c4, d5, e6, f7.'],'Your bishop wins a much more valuable queen. Piece values are a guide; always check for threats to your king too.')
add('Choose a knight promotion',8,'a1K g7k e7P','e7e8n','Promote to a knight with check!','A pawn can become a queen, rook, bishop, or knight. Here, a knight on e8 will check the king on g7.',['Imagine the L-shaped attacks of a knight on e8.','Write e8=N+ to promote to a knight with check.'],'Promotion does not always mean choosing a queen. A knight can give a check that a queen cannot.')

# Each theme is practised from both wings and both sides of the board.
# These are transparent training variations, not claimed as different book problems.
import re
bases=items[:];items=[]
chapter_titles=[
 ['Diagonal checks','Knight checks','File checks','Queen checks','Pawn checks'],
 ['Save a rook','Save a queen','Save a knight','Save a bishop','Find a safe retreat'],
 ['Knight takes rook','Bishop for rook','Pawn takes knight','Rook takes queen','Bishop takes queen'],
 ['Passed pawns','Capture and promote','Active kings','Promotion races','Knight promotions']]
variant_titles=['White side','Other wing','Black side','Black’s other wing','Extra-piece challenge']
for part in range(4):
 themes=[x for x in bases if x['chapter']==part+5]
 assert len(themes)==5
 for theme,base in enumerate(themes):
  for variant in range(5 if theme==4 else 4):
   original=chess.Board(base['states'][0]['fen']);horizontal=variant in (1,3);reverse=variant in (2,3)
   def square(sq):
    f=chess.square_file(sq);r=chess.square_rank(sq)
    return chess.square(7-f if horizontal else f,7-r if reverse else r)
   board=chess.Board(None)
   for sq,piece in original.piece_map().items():board.set_piece_at(square(sq),chess.Piece(piece.piece_type,not piece.color if reverse else piece.color))
   board.turn=not original.turn if reverse else original.turn
   old=chess.Move.from_uci(base['states'][0]['answer']);move=chess.Move(square(old.from_square),square(old.to_square),promotion=old.promotion)
   if variant==4:
    # Add a harmless opponent pawn as a visual distraction, keeping the solution legal.
    for sq in [chess.A7,chess.B7,chess.C7,chess.F7,chess.H7,chess.A6,chess.H6]:
     if board.piece_at(sq):continue
     board.set_piece_at(sq,chess.Piece(chess.PAWN,chess.BLACK))
     if board.is_valid() and move in board.legal_moves and board.san(move)==base['states'][0]['san']:break
     board.remove_piece_at(sq)
    else:raise AssertionError('No safe distractor')
   assert board.is_valid() and move in board.legal_moves,(base['title'],variant)
   def transform(text):
    # Replace complete square names, file names, ranks, and colour labels.
    text=re.sub(r'\b[a-h][1-8]\b',lambda m:chess.square_name(square(chess.parse_square(m[0]))),text)
    if horizontal:
     text=re.sub(r'\b([a-h])-(file|pawn)\b',lambda m:'hgfedcba'['abcdefgh'.index(m[1])]+'-'+m[2],text)
    if reverse:
     text=re.sub(r'\b(White|Black|white|black)\b',lambda m:{'White':'Black','Black':'White','white':'black','black':'white'}[m[0]],text)
     text=text.replace('rank 8','rank TEMP').replace('rank 1','rank 8').replace('rank TEMP','rank 1')
    return text
   legal=[]
   for lm in list(board.legal_moves):
    san=board.san(lm);board.push(lm);legal.append(dict(uci=lm.uci(),san=san,fen=board.fen(),mate=board.is_checkmate(),check=board.is_check()));board.pop()
   san=board.san(move);state=dict(fen=board.fen(),legal=legal,answer=move.uci(),san=san);board.push(move)
   title=base['title']+' — '+variant_titles[variant]
   prompt=transform(base['prompt'])
   # Notation examples must match the transformed move, including pawn-capture files.
   original_san=base['states'][0]['san']
   for field in ('prompt','why','hints'):
    pass
   def words(text):
    text=transform(text)
    # Replace original SAN references after square transformations.
    transformed_san=transform(original_san)
    text=text.replace(transformed_san,san)
    if horizontal and old.promotion and 'pawn can capture' in text:pass
    return text
   hints=[words(h) for h in base['hints']]
   # Give a reliable final notation cue on every variation.
   hints[1]='Write '+san+' for this move.'
   items.append(dict(id=22+len(items),title=title,chapter=5+part*5+theme,part=part+2,states=[state],final=board.fen(),goal='practice',goalText=words(base['goalText']),prompt=words(base['prompt']),hints=hints,why=words(base['why']),wrong='That move is legal. '+words(base['goalText']),source='Original training variation for Arlan: '+variant_titles[variant]+'. Position, legal moves and notation verified with python-chess.'))
(OUT/'next-chapters.json').write_text(json.dumps(items,ensure_ascii=False))
(OUT/'curriculum.json').write_text(json.dumps(chapter_titles))
assert len(items)==84
print('Validated 84 missions: 4 new parts, each with 5 chapters and 21 missions.')
