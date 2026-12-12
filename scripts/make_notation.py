import chess,json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]/'dist'
start=chess.STARTING_FEN
lessons=[
('Squares and pawn moves','Read the file letter first, then the rank number. Pawns have no piece letter in their move name.',[
(start,'e2e4',['e4','Pe4','4e'],'The pawn moved from e2 to e4. The file is e and the rank is four. A pawn needs no piece letter, so we write e4.'),
(start,'d2d4',['Pd4','d4','4d'],'The pawn moved from d2 to d4. Write the file letter d, then the rank number four. Pawns have no piece letter.'),
(start,'c2c4',['4c','Pc4','c4'],'The pawn moved from c2 to c4. Which move name is correct?')]),
('The knight is N','Use a capital piece letter, then the destination square. N means knight. K is already used for king.',[
(start,'g1f3',['Kf3','Nf3','f3'],'The knight moved from g1 to f3. Knight is capital N, followed by f3. We write Nf3.'),
(start,'b1c3',['Nc3','Kc3','c3'],'The knight moved from b1 to c3. Use capital N for knight, then the destination c3.'),
(start.replace(' w ',' b '),'g8f6',['f6','Kf6','Nf6'],'The black knight moved from g8 to f6. Which move name is correct?')]),
('Write a capture','The letter x means captures. Write the piece letter, x, then the destination square.',[
('6k1/8/8/3q4/8/2N5/8/6K1 w - - 0 1','c3d5',['Nd5','Nxd5','xd5'],'The knight captured the queen on d5. Write N for knight, x for captures, then d5.'),
('6k1/8/8/4q3/2N5/8/8/6K1 w - - 0 1','c4e5',['Nxe5','Ne5','Qxe5'],'The knight captured the queen on e5. Use N, then x for captures, then e5.'),
('6k1/8/8/8/3q4/5N2/8/6K1 w - - 0 1','f3d4',['Nd4','Qxd4','Nxd4'],'The knight captured the queen on d4. Which move name shows the capture?')]),
('Add a check sign','R means rook. A plus sign at the end means check: the enemy king is attacked, but may have a way out.',[
('6k1/8/8/8/8/8/8/R5K1 w - - 0 1','a1a8',['Ra8','Ra8+','Ra8#'],'The rook moved from a1 to a8 and gave check. Write R, then a8, then a plus sign.'),
('6k1/8/8/8/8/8/8/1R4K1 w - - 0 1','b1b8',['Rb8+','Rb8#','Rb8'],'The rook moved from b1 to b8 and gave check. Add a plus sign after Rb8.'),
('6k1/8/8/8/8/8/8/2R3K1 w - - 0 1','c1c8',['Rc8#','Rc8','Rc8+'],'The rook moved from c1 to c8. The black king is in check, but can escape. Which move name is correct?')]),
('Write checkmate','The hash sign means checkmate. The king is attacked and has no legal escape. Use the hash sign instead of a plus.',[
('7k/6pp/8/8/8/8/8/4R1K1 w - - 0 1','e1e8',['Re8+','Re8#','Re8'],'The rook moved from e1 to e8 with checkmate. Write R, then e8, then the hash sign.'),
('7k/6pp/8/8/8/8/8/5RK1 w - - 0 1','f1f8',['Rf8#','Rf8','Rf8+'],'The rook moved from f1 to f8 with checkmate. Use the hash sign after Rf8.'),
('7k/6pp/8/8/8/8/8/R5K1 w - - 0 1','a1a8',['Ra8','Ra8+','Ra8#'],'The rook moved from a1 to a8. The black king has no escape from check. Which move name means checkmate?')])]
output=[]
for i,(title,rule,examples) in enumerate(lessons):
 steps=[]
 for fen,uci,choices,text in examples:
  b=chess.Board(fen);assert b.is_valid();m=chess.Move.from_uci(uci);assert m in b.legal_moves
  san=b.san(m);assert san in choices;b.push(m)
  steps.append(dict(before=fen,after=b.fen(),move=uci,answer=san,choices=choices,text=text))
 output.append(dict(id=17+i,chapter=4,title=title,goal='notation',source='Original English notation mini-lesson for Arlan.',why='You learned how to read this kind of chess move. Great thinking!',rule=rule,steps=steps,states=[dict(fen=steps[0]['after'],legal=[])],hints=[rule,rule]))
(root/'notation.json').write_text(json.dumps(output,ensure_ascii=False,indent=2))
print('Validated 15 notation examples and their standard algebraic move names.')
