# Import the function from the local 'factory.py' file 
# The '.' means 'this directory'
from app.factory import create_app 

# You might also import other things you want exposed, like your database object
# from .models import db

app = create_app()

if __name__ == '__main__':
    app.run(debug=True)