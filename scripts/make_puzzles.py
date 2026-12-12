import chess,json,pathlib
OUT=pathlib.Path(__file__).resolve().parents[1]/'dist'
puzzles=[]
def add(title,chapter,fen,line,hints,why,source,goal='mate'):
 b=chess.Board(fen+' - - 0 1' if len(fen.split())==2 else fen)
 assert b.is_valid(),(title,b.status())
 states=[]
 for i,uci in enumerate(line.split()):
  m=chess.Move.from_uci(uci)
  assert m in b.legal_moves,(title,uci,b.fen())
  legal=[]
  for lm in list(b.legal_moves):
   san=b.san(lm);b.push(lm)
   legal.append(dict(uci=lm.uci(),san=san,fen=b.fen(),mate=b.is_checkmate(),check=b.is_check()))
   b.pop()
  states.append(dict(fen=b.fen(),legal=legal,answer=uci,san=b.san(m)))
  b.push(m)
 if goal=='mate':assert b.is_checkmate(),(title,b.fen())
 puzzles.append(dict(id=len(puzzles)+1,title=title,chapter=chapter,states=states,final=b.fen(),hints=hints,why=why,source=source,goal=goal))
y1='Kostrov & Rozhkov · 1000 Chess Problems · Year 1 (2011)'
y2='Kostrov & Rozhkov · 1000 Chess Problems · Year 2 (2011)'
y3='Kostrov & Rozhkov · 1000 Chess Problems · Year 3 (2009)'
add('Find the loose queen',0,'6k1/8/8/3q4/8/2N5/8/6K1 w','c3d5',['Look for a valuable piece that is not protected.','Your knight can jump to d5.'],'Look for undefended pieces before choosing a move. Your knight wins a queen!', 'Original warm-up for the books’ double-attack lessons','win')
add('Keep your king safe',0,'4r1k1/8/8/8/8/8/3R4/4K3 w','d2e2',['Your king is in check along the e-file.','Put your rook between the enemy rook and your king.'],'Check comes first. A block can protect your king without moving it.','Original warm-up for the books’ checkmate lessons','block')
add('Two targets, one knight',0,'3q2k1/8/8/4N3/8/8/8/6K1 w','e5f7 g8h7 f7d8',['Can your knight attack the king and queen at once?','Jump to f7. After the king moves, take the queen.'],'A fork attacks two pieces at once. The king must escape check, and then you win the queen.','Original warm-up for Year 1, lessons 9–11','fork')
add('Your rook has a helper',0,'7k/6pp/8/8/8/8/8/4R1K1 w','e1e8',['Look at the king’s own pawns. Where can it escape?','Move your rook to the last rank.'],'The pawns block the king’s escape. Your rook checks along the back rank. That is checkmate!','Original warm-up for Year 1, lesson 3')
add('The knight’s secret',1,'kq6/nb1N4/8/8/8/8/8/6K1 w','d7b6',['The black king is boxed in by its own pieces.','Which knight jump checks the king on a8?'],'A knight can jump over the crowd. On b6 it checks the king, which has no escape.',y1+' · printed p. 4 · exercise 1')
add('Jump into the corner',1,'kr6/ppp5/8/3N4/8/8/K7/8 w','d5c7',['The king has no empty square beside it.','Your knight can take the pawn on c7.'],'The knight captures with check. The king’s own pieces fill every escape square.',y1+' · printed p. 5 · exercise 6')
add('Sneak past the guards',1,'3qkb2/3pnp2/8/8/4N3/3K4/8/8 w','e4f6',['A knight can give check without opening a file.','Try the knight jump to f6.'],'The knight checks from f6. No defender can take it, and the king cannot escape.',y1+' · printed p. 5 · exercise 7')
add('Rook on the last rank',1,'2r1N2k/4R1pp/p7/1p6/2n3q1/P5PP/1P5K/5R2 w','f1f8',['Use the rook that can reach the back rank.','Move the rook from f1 to f8.'],'Your knight on e8 blocks the enemy rook’s path. Your rook delivers checkmate along rank 8.',y1+' · printed p. 14 · exercise 33')
add('Look all the way across',1,'5k2/4rpp1/6q1/pp2p3/4P3/P7/1PP2P2/4K2R w','h1h8',['Your rook can travel a long way on an open file.','Move the rook on h1 to h8.'],'The enemy rook and pawns block the king’s escape. Your rook controls the back rank.',y1+' · printed p. 14 · exercise 34')
add('Black can do it too',1,'k7/8/8/8/8/8/2p3PP/7K b','c2c1q',['You play Black. The pawn moves down the board.','Reach c1 and choose a queen.'],'Promotion turns your pawn into a queen. The new queen checks along the first rank.', 'Adapted promotion warm-up; inspired by Year 1 pawn endings')
add('Catch the queen',2,'1r6/p2k4/2qn2p1/5p1p/2PR4/5N2/P5PP/5R1K w','f3e5 d7e7 e5c6',['The king and queen sit on neighboring diagonal squares.','Jump to e5 with check. Then capture the queen.'],'Your knight attacks the king on d7 and the queen on c6. After the king moves, collect the queen.',y1+' · printed p. 65 · exercise 201; one legal king reply shown','fork')
add('Find the fork in a crowd',2,'r7/4pkb1/n1p1q1p1/pp5p/2nPN3/P5Q1/1PP3PP/2BR3K w','e4g5 f7e8 g5e6',['Look for a knight check that also attacks the queen.','The fork square is g5.'],'Even with many pieces on the board, check forces the king to respond. Then your knight takes the queen.',y1+' · printed p. 65 · exercise 202; one legal king reply shown','fork')
add('The rook goes first',3,'2r4k/2q3p1/2r4p/p7/5P2/Q3P2P/PN3P2/1K1R4 b','c6c1 d1c1 c7c1',['You play Black. Two attackers can use the same square.','Check with the rook on c6. Then let your queen finish.'],'The rook draws the white rook onto c1. Your queen recaptures with mate. Count attackers and defenders!',y2+' · printed p. 3 · teaching example')
add('Make a new teammate',3,'1n2nr1Q/r3qkP1/p2p2R1/3PpP2/1P2P3/3B4/5P1K/8 w','g7g8q f8g8 h8g8',['Your pawn can promote with check.','Promote on g8. Your queen on h8 will finish the attack.'],'Your new queen draws the rook onto g8. The other queen takes the rook with checkmate.',y2+' · printed p. 3 · Rubechnik–Botvinnik example')
add('Open the winning square',3,'r3qb1r/pppbk1p1/2np2np/4p2Q/2BPP3/2P5/PP3PPP/RNB2RK1 w','c1g5 h6g5 h5g5',['Move with check so Black has to answer.','Move the bishop from c1 to g5. Then use your queen.'],'The bishop gives check and draws the h-pawn onto g5. Your queen captures there with mate.',y3+' · printed p. 3 · Zukertort–Anderssen example')
add('The brave little pawn',3,'5bk1/ppq1p3/2r1P1bp/2p3N1/3B2P1/2P4P/PP3Q2/R5K1 w','f2f7 g6f7 e6f7',['Your pawn can deliver the final check.','Give check with your queen on f7. After the bishop takes it, use your pawn.'],'The queen draws the bishop onto f7. Your pawn captures it with mate, helped by the knight and bishop.',y3+' · printed p. 3 · Shtark–Bergold example')
(OUT/'puzzles.json').write_text(json.dumps(puzzles,ensure_ascii=False))
print(f'Validated {len(puzzles)} positions and all solution moves; every mating line ends in checkmate.')
