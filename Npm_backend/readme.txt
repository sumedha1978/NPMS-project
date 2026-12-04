This Backend for NPMS(Neck Posture Monitering System)

Folder Structure:


Backend
|   .env
|   acc_label_classes.npy
|   acc_lstm_model.h5
|   config.py
|   env.txt
|   flex_label_classes.npy
|   flex_lstm_model.h5
|   package-lock.json
|   package.json
|   readme.txt
|   requirements.txt
|   run.py
|
+---app
|   |   Alerts.py
|   |   auth.py
|   |   ConsultationHistory.py
|   |   Data_Accelerometer.py
|   |   Data_Flex.py
|   |   device_managment.py
|   |   Doctor.py
|   |   ModelInference.py
|   |   models.py
|   |   mqtt2.py
|   |   mqtt_utils.py
|   |   Patient.py
|   |   SharedState.py
|   |   UserThreadManager.py
|   |   user_managment.py
|   |   __init__.py
|   |
|   \---utils
|           aes_utils.py
|           en_de.py
|
+---logs
|       app.log
|
\---migrations
    |   alembic.ini
    |   env.py
    |   README
    |   script.py.mako
    |
    \---versions
            0abe41a4a3ab_.py
            1e4731419eb1_.py
            7cf3fb8ec990_.py
            d465b1d4f328_.py
			
Main File: run.py
Environment File: .env
Config file: config.py


Note: .env file have all the configurable variables such as database and mqtt crediantials.
config file had the default configuration i.e if .env file is not available



Flask Database Migration: 

1. Initialize Migrations
Run the following command in your terminal:
flask db init

This creates a migrations/ directory to store migration files.

2. Create a Migration
After modifying your models, run:
flask db migrate -m "Initial migration"

This generates a migration script inside migrations/versions/.

3. Apply Migrations
Apply the changes to the database:
flask db upgrade